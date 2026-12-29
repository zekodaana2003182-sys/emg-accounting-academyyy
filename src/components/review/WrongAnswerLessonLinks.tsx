import { BookOpen, ListChecks } from "lucide-react";
import { ALL_AVAILABLE_LESSON_BY_ID } from "@/data/curriculumIndex";
import { openLessonRoute } from "@/utils/lessonRoute";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   WrongAnswerLessonLinks — after the final exam / «اختبر ذاكرتك» round:
   direct links to the lessons behind the questions the learner missed
   (locked lessons open their preview card through the normal route) and a
   button that opens «سجل أخطائي» in My Profile. Display only.
   ========================================================================== */

export default function WrongAnswerLessonLinks({
  api,
  lessonIds,
  title = "دروس مرتبطة بالأسئلة اللي غلطت فيها",
}: {
  api: AppApi;
  lessonIds: (string | undefined)[];
  title?: string;
}) {
  const unique = [...new Set(lessonIds.filter((id): id is string => Boolean(id)))]
    .filter((id) => ALL_AVAILABLE_LESSON_BY_ID.has(id))
    .slice(0, 8);

  const openMistakeLog = () => {
    api.openTab("profile");
    window.setTimeout(() => {
      document.getElementById("mistake-log")?.scrollIntoView({ block: "start", behavior: "smooth" });
    }, 450);
  };

  return (
    <div data-testid="wrong-lesson-links" className="space-y-2.5 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
      <h3 className="flex items-center gap-1.5 text-sm font-bold text-[var(--emg-ink)]">
        <BookOpen size={15} aria-hidden="true" className="text-[var(--emg-brand)]" />
        {title}
      </h3>
      {unique.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5">
          {unique.map((id) => (
            <li key={id}>
              <button
                type="button"
                data-testid="wrong-lesson-link"
                onClick={() => openLessonRoute(id)}
                className="inline-flex min-h-9 cursor-pointer items-center rounded-full border border-[#047857]/40 bg-[var(--emg-surface)] px-3 text-start text-[11px] font-bold text-[var(--emg-brand)] transition-colors hover:bg-[var(--emg-surface-alt)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
              >
                {ALL_AVAILABLE_LESSON_BY_ID.get(id)?.titleAr}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs leading-relaxed text-[var(--emg-muted)]">مفيش أسئلة غلط مرتبطة بدروس في المحاولة دي.</p>
      )}
      <button type="button" data-testid="open-mistake-log" onClick={openMistakeLog} className="emg-btn emg-btn-secondary min-h-10 text-xs">
        <ListChecks size={15} aria-hidden="true" />
        افتح سجل الأخطاء
      </button>
    </div>
  );
}
