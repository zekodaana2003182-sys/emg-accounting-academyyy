import { Play } from "lucide-react";
import LockedLessonActions from "@/components/learning/LockedLessonActions";
import { getLessonUnlock } from "@/utils/lessonUnlock";
import type { AppApi } from "@/types/ui";

export default function LessonAccessButton({ lessonId, api, label, onOpenLesson }: {
  lessonId: string;
  api: AppApi;
  label: string;
  onOpenLesson: (lessonId: string) => void;
}) {
  const access = getLessonUnlock(lessonId, api.state);
  return (
    <div className="flex max-w-full flex-col items-start gap-1">
      {access.unlocked ? <button type="button" onClick={() => onOpenLesson(lessonId)} className="emg-btn emg-btn-secondary min-h-9 text-xs"><Play size={13} aria-hidden="true" />{label}</button> : <LockedLessonActions api={api} lessonId={lessonId} />}
      {!access.unlocked ? <p className="max-w-xs text-start text-[11px] leading-relaxed text-[var(--emg-muted)]">{api.isEn ? access.reasonEn : access.reasonAr}</p> : null}
    </div>
  );
}