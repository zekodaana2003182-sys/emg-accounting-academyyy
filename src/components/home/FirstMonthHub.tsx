import { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  CalendarRange,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  MessageCircle,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import Drawer from "@/components/common/Drawer";
import {
  ANXIETY_NORMAL,
  ANXIETY_RED_LINE,
  FIRST_MONTH_DOCUMENTS,
  FIRST_MONTH_INTRO,
  FIRST_MONTH_WEEKS,
  THEORY_DESK_CARDS,
  UNIVERSAL_WORKFLOW_STEPS,
} from "@/data/firstMonthGuide";
import { toneText as toneCopy } from "@/data/onboardingContent";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   FirstMonthHub — 4 compact interactive cards on رحلتي.
   Each opens a tone-aware drawer. Checklist state persists in
   AppStateV1.firstMonthCheckedIds and every toggle logs an audit entry.
   ========================================================================== */

type HubCard = "roadmap" | "documents" | "anxiety" | "translator";

const HUB_CARDS: {
  id: HubCard;
  ar: string;
  en: string;
  subtitleAr: string;
  subtitleEn: string;
  icon: typeof CalendarRange;
}[] = [
  {
    id: "roadmap",
    ar: "خريطة أول 30 يوم في الشغل",
    en: "First 30 days map",
    subtitleAr: "4 مراحل + خطوات تحقق محفوظة",
    subtitleEn: "4 stages + saved checkpoints",
    icon: CalendarRange,
  },
  {
    id: "documents",
    ar: "أعمل إيه في الورقة اللي في إيدي؟",
    en: "What do I do with this paper?",
    subtitleAr: "5 مستندات + 4 خطوات",
    subtitleEn: "5 documents + 4 steps",
    icon: FileText,
  },
  {
    id: "anxiety",
    ar: "بوصلة القلق («طبيعي» مقابل «خط أحمر»)",
    en: "Anxiety compass",
    subtitleAr: "طبيعي مقابل خط أحمر",
    subtitleEn: "Normal vs red line",
    icon: ShieldAlert,
  },
  {
    id: "translator",
    ar: "مترجم «اللي درسته ↔ في المكتب فعليًا»",
    en: "Theory ↔ desk translator",
    subtitleAr: "4 مواقف واقعية",
    subtitleEn: "4 realistic situations",
    icon: ArrowLeftRight,
  },
];

const REASSURANCE: { colleague: string; calm_lecturer: string; direct_pro: string } = {
  colleague: "لو حاسس بالقلق، اسأل على طول. السؤال الطبيعي بيحل، والسكوت هو اللي بيكبر.",
  calm_lecturer:
    "الشعور بالقلق في البداية شائع. العامل المهم هو السؤال والتوثيق، لا تجنب المشكلة.",
  direct_pro: "If unsure, pause and ask. Never hide a cash variance or override a control.",
};

const CARDS_TITLES: Record<HubCard, { ar: string; en: string; subtitleAr: string; subtitleEn: string }> = {
  roadmap: {
    ar: "خريطة أول 30 يوم في الشغل",
    en: "First 30 days on the job",
    subtitleAr: "4 مراحل هادئة + خطوات تحقق",
    subtitleEn: "4 calm stages + checkpoints",
  },
  documents: {
    ar: "أعمل إيه في الورقة اللي في إيدي؟",
    en: "What do I do with this paper?",
    subtitleAr: "5 مستندات يومية + خطوات",
    subtitleEn: "5 everyday documents + steps",
  },
  anxiety: {
    ar: "بوصلة القلق",
    en: "Anxiety compass",
    subtitleAr: "طبيعي مقابل خط أحمر",
    subtitleEn: "Normal vs red line",
  },
  translator: {
    ar: "مترجم «اللي درسته ↔ في المكتب فعليًا»",
    en: "Theory ↔ desk translator",
    subtitleAr: "4 مواقف واقعية",
    subtitleEn: "4 realistic situations",
  },
};

export default function FirstMonthHub({ api, cardIds, embedded = false }: { api: AppApi; cardIds?: HubCard[]; embedded?: boolean }) {
  const { state, isEn, patchState, addAudit, showToast } = api;
  const visibleCards = cardIds ? HUB_CARDS.filter((card) => cardIds.includes(card.id)) : HUB_CARDS;
  const [openCard, setOpenCard] = useState<HubCard | null>(null);
  const [documentId, setDocumentId] = useState(FIRST_MONTH_DOCUMENTS[0].id);

  const checkedIds = state.firstMonthCheckedIds ?? [];
  const totalCheckpoints = FIRST_MONTH_WEEKS.reduce(
    (total, week) => total + week.checkpoints.length,
    0,
  );
  const checkedCount = totalCheckpoints
    ? FIRST_MONTH_WEEKS.reduce(
        (total, week) =>
          total + week.checkpoints.filter((checkpoint) => checkedIds.includes(checkpoint.id)).length,
        0,
      )
    : 0;

  const toggleCheckpoint = (checkpointId: string, label: string) => {
    const current = state.firstMonthCheckedIds ?? [];
    const isChecked = current.includes(checkpointId);
    const next = isChecked ? current.filter((id) => id !== checkpointId) : [...current, checkpointId];
    patchState({ firstMonthCheckedIds: next });
    addAudit({
      actionType: "first_month_checklist_toggled",
      summaryAr: `${isChecked ? "إلغاء تأشير" : "تأشير"} خطوة في خريطة أول 30 يوم: ${label}`,
      beforeValue: String(isChecked),
      afterValue: String(!isChecked),
    });
    showToast(
      isChecked
        ? isEn
          ? "Checkpoint unchecked"
          : "تم إلغاء تأشير الخطوة"
        : isEn
          ? "Checkpoint checked"
          : "تم تأشير الخطوة",
      "success",
    );
  };

  const selectedDocument =
    FIRST_MONTH_DOCUMENTS.find((document) => document.id === documentId) ??
    FIRST_MONTH_DOCUMENTS[0];

  const title = openCard ? CARDS_TITLES[openCard] : null;

  return (
    <>
      <section className={embedded ? "" : "emg-card overflow-hidden"}>
        {!embedded ? <div className="border-b border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="emg-section-title">
              <Sparkles size={17} aria-hidden="true" />
              {isEn ? "First 30 days & anti-anxiety hub" : "أول 30 يوم + بوصلة القلق"}
            </h2>
            <span className="num-tabular emg-badge" dir="ltr">
              {checkedCount}/{totalCheckpoints}
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
            {isEn
              ? "Four compact, tone-aware cards for the first month: roadmap, paperwork, anxiety compass, and theory-to-desk translation."
              : "4 بطاقات مختصرة وروح شرح متغيرة: خريطة الشهر، الورق، بوصلة القلق، وترجمة النظري للمكتب."}
          </p>
        </div> : null}

        <div className={embedded ? "grid gap-2.5 sm:grid-cols-2" : "grid gap-2.5 p-3 sm:grid-cols-2"}>
          {visibleCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => setOpenCard(card.id)}
                className="flex min-h-16 w-full cursor-pointer items-start gap-2.5 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3 text-start transition hover:border-[#047857]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
              >
                <span
                  className="pointer-events-none flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                  style={{ background: "var(--emg-surface-alt)", color: "var(--emg-brand)" }}
                  aria-hidden="true"
                >
                  <Icon size={18} />
                </span>
                <span className="pointer-events-none min-w-0 flex-1">
                  <span className="block text-xs font-bold leading-snug text-[var(--emg-ink)]">
                    {isEn ? card.en : card.ar}
                  </span>
                  <span className="mt-0.5 block text-[10px] leading-relaxed text-[var(--emg-muted)]">
                    {isEn ? card.subtitleEn : card.subtitleAr}
                  </span>
                </span>
                <ArrowLeft
                  size={16}
                  aria-hidden="true"
                  className="mt-1 shrink-0 text-[var(--emg-muted)] rtl:rotate-180"
                />
              </button>
            );
          })}
        </div>
      </section>

      <Drawer
        open={openCard !== null}
        onClose={() => setOpenCard(null)}
        title={isEn ? title?.en ?? "" : title?.ar ?? ""}
        subtitle={isEn ? title?.subtitleEn : title?.subtitleAr}
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--emg-muted)]">
              <Sparkles size={13} aria-hidden="true" />
              {isEn
                ? `Tone: ${state.explanationTone}`
                : `روح الشرح الحالية: ${state.explanationTone}`}
            </p>
            <button type="button" className="emg-btn emg-btn-primary" onClick={() => setOpenCard(null)}>
              {isEn ? "Close" : "إغلاق"}
            </button>
          </div>
        }
      >
        {openCard === "roadmap" ? (
          <div className="space-y-3">
            <p className="text-sm leading-relaxed text-[var(--emg-muted)]">
              {toneCopy(state.explanationTone, FIRST_MONTH_INTRO)}
            </p>

            <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
              <div className="flex items-center justify-between text-[11px] font-bold text-[var(--emg-ink)]">
                <span>{isEn ? "Checklist progress" : "تقدم الخطوات"}</span>
                <span className="num-tabular" dir="ltr">
                  {checkedCount}/{totalCheckpoints}
                </span>
              </div>
              <div className="emg-progress-track mt-2">
                <span
                  className="emg-progress-fill"
                  style={{ transform: `scaleX(${checkedCount / Math.max(totalCheckpoints, 1)})` }}
                />
              </div>
            </div>

            {FIRST_MONTH_WEEKS.map((week) => (
              <section key={week.id} className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="emg-badge emg-badge-gold">
                    <CalendarRange size={11} aria-hidden="true" />
                    {week.week}
                  </span>
                  <h3 className="text-xs font-bold text-[var(--emg-ink)]">
                    {isEn ? week.titleEn : week.titleAr}
                  </h3>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">{week.goalAr}</p>

                <div className="mt-2 space-y-1">
                  {week.checkpoints.map((checkpoint) => {
                    const checked = checkedIds.includes(checkpoint.id);
                    return (
                      <label
                        key={checkpoint.id}
                        className={cn(
                          "flex min-h-11 cursor-pointer items-start gap-2 rounded-lg border px-2.5 py-2 text-xs leading-relaxed transition-colors",
                          checked
                            ? "border-[var(--emg-success)] bg-[var(--emg-success-bg)] text-[var(--emg-success)]"
                            : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-ink)]",
                        )}
                      >
                        <input
                          type="checkbox"
                          className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--emg-brand)]"
                          checked={checked}
                          onChange={() => toggleCheckpoint(checkpoint.id, checkpoint.labelAr)}
                        />
                        <span className="font-semibold">{checkpoint.labelAr}</span>
                      </label>
                    );
                  })}
                </div>

                <div className="mt-2 rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2.5">
                  <p className="flex items-center gap-1.5 text-[10px] font-bold text-[var(--emg-muted)]">
                    <MessageCircle size={12} aria-hidden="true" />
                    {isEn ? "Safe questions to ask" : "أسئلة آمنة تسألها"}
                  </p>
                  <ul className="mt-1 space-y-0.5 text-[11px] leading-relaxed text-[var(--emg-ink)]">
                    {week.questionsAr.map((question) => (
                      <li key={question}>• {question}</li>
                    ))}
                  </ul>
                </div>

                <p className="mt-2 rounded-lg bg-[var(--emg-warning-bg)] p-2 text-[11px] leading-relaxed text-[var(--emg-warning)]">
                  {isEn ? week.tip.direct_pro : toneCopy(state.explanationTone, week.tip)}
                </p>
              </section>
            ))}
          </div>
        ) : null}

        {openCard === "documents" ? (
          <div className="space-y-3">
            <p className="text-sm leading-relaxed text-[var(--emg-muted)]">
              {isEn
                ? "Use the same four steps for every paper that lands in your hands."
                : "استخدم نفس الأربع خطوات مع كل ورقة توصلك."}
            </p>

            <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 text-[11px] leading-relaxed text-[var(--emg-ink)]">
              <p>
                <span className="font-bold text-[var(--emg-brand)]">{isEn ? "Document cycle: " : "الدورة المستندية: "}</span>
                {isEn
                  ? "The document is the starting point — no entry is recorded without a supporting document."
                  : "المستند هو نقطة الانطلاق، ومن غيره لا يُسجَّل قيد."}
              </p>
              <p className="mt-1">
                <span className="font-bold text-[var(--emg-brand)]">{isEn ? "Accounting cycle: " : "الدورة المحاسبية: "}</span>
                {isEn
                  ? "Analysis ← Entry ← Posting ← Trial balance ← Financial statements."
                  : "تحليل ← قيد ← ترحيل ← ميزان مراجعة ← قوائم مالية."}
              </p>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {UNIVERSAL_WORKFLOW_STEPS.map((step) => (
                <div
                  key={step.step}
                  className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2 text-center"
                >
                  <span className="num-tabular flex h-5 w-5 mx-auto items-center justify-center rounded-full bg-[var(--emg-brand)] text-[10px] font-bold text-white" dir="ltr">
                    {step.step}
                  </span>
                  <p className="mt-1 text-[10px] font-bold text-[var(--emg-ink)]">
                    {isEn ? step.titleEn : step.titleAr}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {FIRST_MONTH_DOCUMENTS.map((document) => (
                <button
                  key={document.id}
                  type="button"
                  onClick={() => setDocumentId(document.id)}
                  className="emg-chip"
                  data-active={document.id === documentId}
                  aria-pressed={document.id === documentId}
                >
                  {isEn ? document.labelEn : document.labelAr}
                </button>
              ))}
            </div>

            <section className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
              <h3 className="text-sm font-bold text-[var(--emg-ink)]">
                {isEn ? selectedDocument.labelEn : selectedDocument.labelAr}
              </h3>
              <ol className="mt-2 space-y-2">
                {selectedDocument.steps.map((step) => (
                  <li key={step.step} className="flex items-start gap-2">
                    <span className="num-tabular flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--emg-brand)] text-[10px] font-bold text-white" dir="ltr">
                      {step.step}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-bold text-[var(--emg-ink)]">
                        {isEn ? step.titleAr : step.titleAr}
                      </span>
                      <span className="block text-[11px] leading-relaxed text-[var(--emg-muted)]">
                        {step.detailAr}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </section>

            <p className="emg-banner-info">
              {isEn
                ? "These are training scenarios. Follow the actual document policy of your own company."
                : "دي مواقف تدريبية. اتبع سياسة المستندات الفعلية في شركتك."}
            </p>
          </div>
        ) : null}

        {openCard === "anxiety" ? (
          <div className="space-y-3">
            <p className="text-sm leading-relaxed text-[var(--emg-muted)]">
              {toneCopy(state.explanationTone, REASSURANCE)}
            </p>

            <section className="rounded-xl border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-3">
              <h3 className="flex items-center gap-1.5 text-xs font-bold text-[var(--emg-success)]">
                <CheckCircle2 size={15} aria-hidden="true" />
                {isEn ? "Normal — don't worry about it" : "طبيعي وما تقلقش منه"}
              </h3>
              <ul className="mt-2 space-y-1.5">
                {ANXIETY_NORMAL.map((item) => (
                  <li key={item.id} className="flex items-start gap-1.5 text-[11px] leading-relaxed text-[var(--emg-ink)]">
                    <CheckCircle2 size={12} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--emg-success)]" />
                    {item.textAr}
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-xl border border-[var(--emg-danger)] bg-[#FDECEC] p-3">
              <h3 className="flex items-center gap-1.5 text-xs font-bold text-[var(--emg-danger-text)]">
                <AlertTriangle size={15} aria-hidden="true" />
                {isEn ? "Red line — act immediately" : "خط أحمر لازم تتصرف فورًا"}
              </h3>
              <ul className="mt-2 space-y-1.5">
                {ANXIETY_RED_LINE.map((item) => (
                  <li key={item.id} className="flex items-start gap-1.5 text-[11px] leading-relaxed text-[var(--emg-ink)]">
                    <AlertTriangle size={12} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--emg-danger-text)]" />
                    {item.textAr}
                  </li>
                ))}
              </ul>
            </section>

            <p className="emg-banner-warning flex items-start gap-2">
              <ShieldAlert size={15} aria-hidden="true" className="mt-0.5 shrink-0" />
              <span>
                {isEn
                  ? "If you are unsure, stop and ask. Never hide a cash variance or override a control."
                  : "لو شككت، توقف واسأل. لا تخفي فرقًا نقديًا ولا تتجاوز ضوابط."}
              </span>
            </p>
          </div>
        ) : null}

        {openCard === "translator" ? (
          <div className="space-y-3">
            <p className="text-sm leading-relaxed text-[var(--emg-muted)]">
              {isEn
                ? "Four situations where the theory becomes a real desk action."
                : "4 مواقف بيبقى فيها النظري فعل على المكتب."}
            </p>

            {THEORY_DESK_CARDS.map((card) => (
              <section key={card.id} className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
                <div className="grid gap-2 sm:grid-cols-[1fr_auto_1fr]">
                  <div className="rounded-lg bg-[var(--emg-surface-alt)] p-2.5">
                    <p className="text-[10px] font-bold text-[var(--emg-muted)]">
                      {isEn ? "Theory" : "اللي درسته"}
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-[var(--emg-ink)]">
                      {isEn ? card.theoryEn : card.theoryAr}
                    </p>
                    {!isEn ? (
                      <p className="num-tabular mt-0.5 text-[10px] text-[var(--emg-muted)]" dir="ltr">
                        {card.theoryEn}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex items-center justify-center">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--emg-brand)] text-white" aria-hidden="true">
                      <ArrowLeftRight size={14} />
                    </span>
                  </div>
                  <div className="rounded-lg border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-2.5">
                    <p className="text-[10px] font-bold text-[var(--emg-success)]">
                      {isEn ? "On the desk" : "في المكتب فعليًا"}
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-[var(--emg-ink)]">
                      {isEn ? card.deskEn : card.deskAr}
                    </p>
                    {!isEn ? (
                      <p className="num-tabular mt-0.5 text-[10px] text-[var(--emg-muted)]" dir="ltr">
                        {card.deskEn}
                      </p>
                    ) : null}
                  </div>
                </div>
                <p className="mt-2 rounded-lg bg-[var(--emg-warning-bg)] p-2 text-[11px] leading-relaxed text-[var(--emg-warning)]">
                  {card.noteAr}
                </p>
              </section>
            ))}
          </div>
        ) : null}

        <div className="mt-4 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--emg-ink)]">
            <ClipboardCheck size={14} aria-hidden="true" />
            {isEn ? "Honest note" : "ملاحظة أمينة"}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
            {isEn
              ? "This hub is a training preview. Company policies, tax rules, and document handling always take priority over this guide."
              : "دي معاينة تدريبية. سياسات الشركة والقواعد الضريبية وإجراءات المستندات دائماً أعلى من الدليل."}
          </p>
        </div>
      </Drawer>
    </>
  );
}
