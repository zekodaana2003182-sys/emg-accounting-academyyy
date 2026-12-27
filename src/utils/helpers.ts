/* Shared small helpers used across Phase 1A components. */

export function createId(prefix = "id"): string {
  const random =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${random}`;
}

/** Trigger a real client-side JSON download (backup / safe export). */
export function downloadJson(data: unknown, filename: string): boolean {
  try {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    return true;
  } catch {
    return false;
  }
}

/** Locale-aware label helper (the UI is Arabic-only; `isEn` is always false). */
export function L(ar: string, en: string, isEn: boolean): string {
  return isEn ? en : ar;
}

/** Parse a file into an unknown JSON value, never throwing. */
export async function readJsonFile(file: File): Promise<{ ok: true; data: unknown } | { ok: false; error: string }> {
  try {
    const text = await file.text();
    if (!text.trim()) return { ok: false, error: "الملف فاضي — اختار نسخة احتياطية JSON صحيحة." };
    const data: unknown = JSON.parse(text);
    return { ok: true, data };
  } catch {
    return { ok: false, error: "مش قادر أقرا الملف كملف JSON سليم. جرّب نسخة احتياطية من التطبيق." };
  }
}

/** Clamp a number to a range. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
