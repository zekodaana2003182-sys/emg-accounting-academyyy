import { useState } from "react";
import { ArrowRight, Crosshair, NotebookPen, Trophy } from "lucide-react";
import MillionaireGame from "@/components/challenges/MillionaireGame";
import TrapGame from "@/components/challenges/TrapGame";
import { getMistakes } from "@/utils/mistakeLog";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   ChallengesHub — تبويب التحديات
   Two fully-clickable game cards plus a shortcut to the mistake log in
   ملفي. Games open in place with a clear "رجوع للتحديات" exit and a
   smooth scroll to the top.
   ========================================================================== */

type OpenGame = "none" | "millionaire" | "trap";

const CARD_BUTTON =
  "cursor-pointer w-full text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B4E]/40 hover:border-[#174B4E]/40 active:scale-[0.98] transition";

export default function ChallengesHub({ api }: { api: AppApi }) {
  const { isEn, openTab } = api;
  const [openGame, setOpenGame] = useState<OpenGame>("none");

  const unresolvedCount = getMistakes().filter((mistake) => !mistake.resolved).length;

  const open = (game: OpenGame) => {
    setOpenGame(game);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const back = () => {
    setOpenGame("none");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (openGame === "millionaire") {
    return <MillionaireGame api={api} onClose={back} />;
  }
  if (openGame === "trap") {
    return <TrapGame api={api} onClose={back} />;
  }

  return (
    <div className="w-full space-y-5">
      <section className="space-y-1.5">
        <h1 className="flex items-center gap-2 text-xl font-bold text-[var(--emg-ink)] sm:text-2xl">
          <Trophy size={21} aria-hidden="true" className="emg-pop text-[var(--emg-brand)]" />
          {isEn ? "Challenges" : "التحديات"}
        </h1>
        <p className="max-w-[54ch] text-xs leading-relaxed text-[var(--emg-muted)] sm:text-[13px]">
          {isEn
            ? "Test yourself with fresh questions, spot hidden traps, and review every mistake you make."
            : "اختبر نفسك بأسئلة متجددة، واكتشف الفخاخ المستخبية، وراجع كل غلطة بتقع فيها."}
        </p>
        <button
          type="button"
          onClick={() => openTab("profile")}
          className="num-tabular inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--emg-border)] bg-white px-3 text-[11px] font-bold text-[var(--emg-brand)] transition hover:border-[#174B4E]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B4E]/40 active:scale-[0.98]"
        >
          <NotebookPen size={13} aria-hidden="true" />
          {isEn ? "My mistake log for review" : "سجل أخطائي للمراجعة"}
          <span dir="ltr">({unresolvedCount})</span>
        </button>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        <button
          type="button"
          onClick={() => open("millionaire")}
          className={cn(
            CARD_BUTTON,
            "emg-card-group flex flex-col items-start gap-2.5 rounded-2xl border border-[var(--emg-border)] bg-white p-4 sm:p-5",
          )}
        >
          <span className="pointer-events-none flex h-11 w-11 items-center justify-center rounded-xl bg-[#174B4E] text-white" aria-hidden="true">
            <Trophy size={20} />
          </span>
          <span className="pointer-events-none text-base font-bold leading-snug text-[var(--emg-ink)]">
            اختبر ذاكرتك المحاسبية
          </span>
          <span className="num-tabular pointer-events-none text-xs leading-relaxed text-[var(--emg-muted)]">
            {isEn ? "12 questions · 4 easy / 4 medium / 4 hard" : "12 سؤالًا · 4 سهل / 4 متوسط / 4 صعب"}
          </span>
          <span className="pointer-events-none rounded-full bg-[var(--emg-surface-alt)] px-2 py-0.5 text-[10px] font-bold text-[var(--emg-muted)]">
            {isEn ? "Fresh questions every round" : "أسئلة متجددة كل جولة"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => open("trap")}
          className={cn(
            CARD_BUTTON,
            "emg-card-group flex flex-col items-start gap-2.5 rounded-2xl border border-[var(--emg-border)] bg-white p-4 sm:p-5",
          )}
        >
          <span className="pointer-events-none flex h-11 w-11 items-center justify-center rounded-xl bg-[#B42E2A] text-white" aria-hidden="true">
            <Crosshair size={20} />
          </span>
          <span className="pointer-events-none text-base font-bold leading-snug text-[var(--emg-ink)]">
            {isEn ? "Trap Game" : "لعبة الفخ"}
          </span>
          <span className="num-tabular pointer-events-none text-xs leading-relaxed text-[var(--emg-muted)]">
            {isEn ? "6 trap-spotting questions · 2 / 2 / 2" : "6 أسئلة اكتشاف أخطاء · 2 سهل / 2 متوسط / 2 صعب"}
          </span>
          <span className="pointer-events-none rounded-full bg-[var(--emg-surface-alt)] px-2 py-0.5 text-[10px] font-bold text-[var(--emg-muted)]">
            {isEn ? "Entries · Terms · Balance · Excel" : "قيود · مصطلحات · توازن · Excel"}
          </span>
        </button>
      </div>

      <button
        type="button"
        onClick={() => openTab("profile")}
        className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 text-xs font-bold text-[var(--emg-brand)] underline decoration-[var(--emg-border)] underline-offset-4 transition hover:decoration-[var(--emg-brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B4E]/40"
      >
        {isEn ? "Review your unresolved mistakes in My Profile" : "راجع أخطاءك غير المحلولة في ملفي"}
        <ArrowRight size={14} aria-hidden="true" className="rtl:-scale-x-100" />
        <span className="num-tabular" dir="ltr">({unresolvedCount})</span>
      </button>
    </div>
  );
}
