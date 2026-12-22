import { useState } from "react";
import { Lock } from "lucide-react";
import { getFeedback } from "@/data/egyptianFeedback";
import { getLessonUnlock } from "@/utils/lessonUnlock";
import type { AppApi } from "@/types/ui";

export default function LockedLessonActions({ api, lessonId }: { api: AppApi; lessonId: string }) {
  const [shake, setShake] = useState(0);
  const access = getLessonUnlock(lessonId, api.state);
  const handleLocked = () => {
    setShake((value) => value + 1);
    api.showToast(`${getFeedback("locked", api.state.explanationTone, api.isEn)} ${api.isEn ? access.reasonEn : access.reasonAr}`, "info");
  };
  return (
    <div className="flex w-full max-w-full flex-wrap items-center gap-2 sm:w-auto sm:shrink-0 sm:flex-nowrap">
      <button type="button" onClick={handleLocked} className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-[#EAE8E1] bg-[#FAF9F6] px-3 text-xs font-bold text-[#4B6364] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B4E]/40 active:scale-[0.98]" aria-label={`${api.isEn ? "Locked" : "مقفل"}: ${api.isEn ? access.lesson?.titleEn : access.lesson?.titleAr}`}>
        <Lock key={shake} size={14} className={shake ? "emg-lock-shake" : undefined} aria-hidden="true" />{api.isEn ? "Locked" : "مقفل"}
      </button>
      {access.previousLesson ? <button type="button" onClick={() => api.openSkipChallenge(lessonId)} className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-[#174B4E]/30 bg-white px-3 text-xs font-bold text-[#174B4E] transition hover:bg-[#F2F7F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B4E]/40 active:scale-[0.98]">
        {api.isEn ? "Unlock challenge" : "تخطّي باختبار"}
      </button> : null}
    </div>
  );
}