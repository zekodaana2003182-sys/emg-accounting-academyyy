import { GitCompareArrows } from "lucide-react";
import type { ConfusingTwin } from "@/data/confusingTwins";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   ConfusingTwinCard — التوأم المُربِك
   Fixed in-lesson block: الفرق الحقيقي + ليه التانية فخ؟ + مثال عملي سريع.
   ========================================================================== */

export default function ConfusingTwinCard({
  api,
  twin,
}: {
  api: AppApi;
  twin: ConfusingTwin;
}) {
  const { isEn } = api;
  return (
    <section className="space-y-2 rounded-2xl border border-[#174B4E]/30 bg-[#F2F7F6] p-3.5">
      <p className="flex items-center gap-1.5 text-xs font-bold text-[#174B4E]">
        <GitCompareArrows size={15} aria-hidden="true" />
        {isEn ? "Confusing twins" : "التوأم المُربِك"}: {twin.pairAr}
      </p>
      <div className="space-y-1.5 text-[11px] leading-relaxed text-[var(--emg-ink)]">
        <p>
          <span className="font-bold text-[#174B4E]">{isEn ? "The real difference: " : "الفرق الحقيقي: "}</span>
          {twin.realDifferenceAr}
        </p>
        <p>
          <span className="font-bold text-[#B42E2A]">{isEn ? "Why the twin is a trap: " : "ليه التانية فخ؟ "}</span>
          {twin.whyTrapAr}
        </p>
        <p className="rounded-lg bg-white/70 px-2.5 py-1.5">
          <span className="font-bold text-[var(--emg-success)]">{isEn ? "Quick example: " : "مثال عملي سريع: "}</span>
          {twin.exampleAr}
        </p>
      </div>
    </section>
  );
}
