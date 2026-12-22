import { useState } from "react";
import { BookOpen, Sparkles } from "lucide-react";
import JournalEntryEditor from "@/components/workspace/JournalEntryEditor";
import JournalEntriesList from "@/components/workspace/JournalEntriesList";
import { toneText } from "@/data/onboardingContent";
import type { AppApi } from "@/types/ui";
import type { JournalEntry } from "@/types/accounting";

/* ==========================================================================
   JournalLabView — wires the journal entry editor, the posted/draft entries
   list, sample seeding, and the live explanation-tone micro-copy.
   ========================================================================== */

const TONE_NOTE: { colleague: string; calm_lecturer: string; direct_pro: string } = {
  colleague: "هنعمل قيد تجريبي سوا خطوة بخطوة، من غير تعقيد. ابدأ بالاسم والمبالغ، وخليني أطبطب على التوازن.",
  calm_lecturer:
    "قبل الترحيل، تأكد من تساوي مجموع المدين مع مجموع الدائن، ومن أن كل سطر يحتوي حسابًا نشطًا ومبلغًا صحيحًا.",
  direct_pro: "Dr = Cr. Validate accounts, amounts, date, and description before posting.",
};

const TONE_LABELS_AR: Record<string, string> = {
  colleague: "زميلك في الشركة",
  calm_lecturer: "المحاضر الهادي",
  direct_pro: "المختصر العملي",
};

export default function JournalLabView({ api }: { api: AppApi }) {
  const { state, isEn } = api;
  const [loadedDraft, setLoadedDraft] = useState<JournalEntry | null>(null);

  return (
    <div className="space-y-4">
      <section className="emg-card emg-card-pad">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h2 className="emg-section-title">
              <BookOpen size={17} aria-hidden="true" className="text-[var(--emg-brand)]" />
              {isEn ? "Journal lab" : "معمل القيود اليومية"}
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[var(--emg-muted)]">
              {toneText(state.explanationTone, TONE_NOTE)}
            </p>
          </div>
          <span className="emg-badge emg-badge-gold">
            <Sparkles size={11} aria-hidden="true" />
            {isEn ? TONE_LABELS_AR[state.explanationTone] : TONE_LABELS_AR[state.explanationTone]}
          </span>
        </div>
      </section>

      <JournalEntryEditor
        key={loadedDraft?.id ?? "new-draft"}
        api={api}
        initialDraft={loadedDraft}
        onReset={() => setLoadedDraft(null)}
        onPosted={() => setLoadedDraft(null)}
      />

      <JournalEntriesList api={api} onEditDraft={setLoadedDraft} />
    </div>
  );
}
