/* ==========================================================================
   ZeroSum — Arabic/English text normalizer for interview evaluation.
   Unifies hamza forms, ة/ه, ى/ي, ال prefix, diacritics and tatweel,
   converts Arabic-Indic digits, and provides fuzzy token matching.
   ========================================================================== */

export function normalizeArabic(value: string): string {
  return value
    .toLowerCase()
    .replace(/[ً-ٰٟ]/g, "") // diacritics + tatweel
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/٬/g, ",")
    .replace(/٫/g, ".")
    .replace(/\s+/g, " ")
    .trim();
}

/** Strip the Arabic definite article from a word (القيود → قيود). */
export function stripArticle(word: string): string {
  return word.startsWith("ال") && word.length > 3 ? word.slice(2) : word;
}

export function tokenize(value: string): string[] {
  return normalizeArabic(value)
    .split(/[\s،,؛;:.!?؟()\[\]{}"«»\/\\|+=<>*_-]+/)
    .map((token) => stripArticle(token.trim()))
    .filter((token) => token.length >= 2);
}

/** Small Levenshtein distance (capped) for fuzzy token matching. */
export function editDistance(a: string, b: string, max = 2): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp: number[][] = Array.from({ length: rows }, () => new Array(cols).fill(0));
  for (let i = 0; i < rows; i++) dp[i][0] = i;
  for (let j = 0; j < cols; j++) dp[0][j] = j;
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

/**
 * Does the normalized answer contain the concept (exact, synonym, or fuzzy)?
 * Handles جامع المنصوره ↔ جامعة المنصورة and اكسيل ↔ Excel via synonyms.
 */
export function containsConcept(
  normalizedAnswer: string,
  answerTokens: string[],
  concept: string,
  synonyms: string[],
): boolean {
  const normalizedConcept = normalizeArabic(concept);
  if (normalizedAnswer.includes(normalizedConcept)) return true;
  const conceptTokens = tokenize(concept);
  for (const synonym of synonyms) {
    if (normalizedAnswer.includes(normalizeArabic(synonym))) return true;
  }
  // Fuzzy: any answer token within edit distance 1 of a concept token (len ≥ 4).
  for (const conceptToken of conceptTokens) {
    if (conceptToken.length < 4) continue;
    for (const answerToken of answerTokens) {
      if (answerToken.length < 4) continue;
      if (editDistance(conceptToken, answerToken, 1) <= 1) return true;
    }
  }
  return false;
}

/** Split an answer on contrast markers so "بس عندي…" rescues the positive part. */
export function positiveSegments(answer: string): string[] {
  const normalized = normalizeArabic(answer);
  const parts = normalized.split(/\s+(بس|لكن|ولكن|الا|إلا|غير ان|غير أن)\s+/);
  // Keep the tail after the last contrast marker plus the whole text.
  const tail = parts[parts.length - 1] ?? normalized;
  return [normalized, tail];
}

/** Remove negated phrases (معنديش خبرة…) so they never cancel positives. */
export function stripNegations(normalizedAnswer: string): string {
  return normalizedAnswer.replace(
    /(معنديش|ماعنديش|ما عنديش|لا يوجد|مفيش|بدون|غير)\s+[^،,؛;.!؟\n]{0,40}/g,
    " ",
  );
}

/** Gibberish guard: very short or token-less answers are never "good". */
export function isGibberish(answer: string): boolean {
  const tokens = tokenize(answer);
  if (tokens.length < 3) return true;
  const meaningful = tokens.filter((token) => /[a-z\u0600-\u06FF]/.test(token) && token.length >= 3);
  return meaningful.length < 2;
}

/** Extract numbers (Arabic-Indic or Latin) from an answer. */
export function extractNumbers(answer: string): number[] {
  const latin = normalizeArabic(answer).replace(/,/g, "");
  const matches = latin.match(/\d+(?:\.\d+)?/g) ?? [];
  return matches.map((value) => Number(value)).filter((value) => Number.isFinite(value));
}
