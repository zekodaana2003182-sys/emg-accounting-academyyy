import { useState } from "react";
import { CalendarRange, Check } from "lucide-react";
import { ACCOUNTING_ROLES, ROLE_GROUP_LABELS, type RoleGroup } from "@/data/accountingRoles";
import { ALL_AVAILABLE_LESSON_BY_ID } from "@/data/curriculumIndex";
import type { InterviewAxis } from "@/components/references/InterviewSimulator";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   SevenDayPlan — خطة 7 أيام لوظيفتك المستهدفة
   Generated locally from the target role: platform lessons, reference
   calculators/documents, and interview drills aimed at the weakest axis.
   ========================================================================== */

const GROUP_LESSONS: Record<RoleGroup, string[]> = {
  A: ["lesson_1_coa_documents", "lesson_2_journal_entries", "lesson_2_cash_petty"],
  B: ["lesson_2_ledgers_tb", "lesson_2_adjustments", "lesson_3_statements"],
  C: ["lesson_0_daily_math", "lesson_2_ar_ap", "lesson_3_closing"],
  D: ["lesson_2_inventory", "lesson_3_cashflow_ratios", "lesson_2_depreciation"],
  E: ["lesson_2_bank_rec", "lesson_2_checks", "lesson_3_statements"],
  F: ["lesson_2_inventory", "lesson_2_bank_rec", "lesson_3_cashflow_ratios"],
};

const AXIS_DRILL_AR: Record<InterviewAxis, string> = {
  content: "تدريب مضمون: أعد إجابة سؤالين فنيين بصوت عالٍ وغطِّ كل كلماتهما المفتاحية دون نظر.",
  structure: "تدريب ترتيب: اكتب أي إجابة في 3 أسطر فقط — مشكلة، خطوة، نتيجة برقم — قبل ما تتكلم.",
  language: "تدريب لغة: سجّل إجابتك صوتيًا واسمعها، واستبدل أي تعبير عامي بصياغة مهنية بنفس المعنى.",
};

export interface SevenDayItem {
  day: number;
  titleAr: string;
  tasksAr: string[];
  lessonId?: string;
}

export function buildSevenDayPlan(roleId: string, weakestAxis: InterviewAxis | null): SevenDayItem[] {
  const role = ACCOUNTING_ROLES.find((item) => item.id === roleId) ?? ACCOUNTING_ROLES[0];
  const lessons = GROUP_LESSONS[role.group]
    .map((id) => ALL_AVAILABLE_LESSON_BY_ID.get(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const drill = weakestAxis ? AXIS_DRILL_AR[weakestAxis] : "تدريب إنترفيو: أجب سؤالًا واحدًا بصوت عالٍ وسجّل ملاحظاتك على الترتيب والمضمون.";
  const pick = (index: number) => lessons[index % Math.max(lessons.length, 1)];

  return [
    {
      day: 1,
      titleAr: `راجع أساس وظيفة ${role.titleAr}`,
      tasksAr: [
        `اقرأ ملف الوظيفة المهني ومهامها اليومية والأسبوعية والشهرية.`,
        `ادرس درس: ${pick(0)?.titleAr ?? ""} واكتب 3 نقاط هتتكلم عنها في الإنترفيو.`,
        drill,
      ],
      lessonId: pick(0)?.id,
    },
    {
      day: 2,
      titleAr: "درّب أهم مهارة تقنية",
      tasksAr: [
        `ادرس درس: ${pick(1)?.titleAr ?? ""} وحل تمرينه المستقل 2/2.`,
        "افتح الحاسبات السريعة في المرجع الفني وجرّب حاسبة واحدة مرتبطة بشغل الوظيفة.",
        drill,
      ],
      lessonId: pick(1)?.id,
    },
    {
      day: 3,
      titleAr: "مستندات الوظيفة على الحقيقة",
      tasksAr: [
        "افتح مكتبة المستندات المشروحة وراجع المستندين الأقرب لمهام وظيفتك.",
        "اكتب لنفسك: مين بيطلّع كل مستند وبيتسجل إمتى وفين محاسبيًا.",
        drill,
      ],
    },
    {
      day: 4,
      titleAr: "جهّز الـ CV لنفس الوظيفة",
      tasksAr: [
        "افتح بنك كلمات ATS لنفس مجموعتك ووظيفتك وحدّد 8 كلمات صادقة لخبرتك.",
        "اكتب نقطتين قبل/بعد بأرقام من تدريبك أو شغلك، وشغّل فاحص الـ CV على إعلان حقيقي.",
        drill,
      ],
    },
    {
      day: 5,
      titleAr: "جولة إنترفيو مركّزة",
      tasksAr: [
        "شغّل محاكي الإنترفيو بنوع الجولة الأضعف عندك على نفس الوظيفة.",
        "أعد كتابة إجابة واحدة بنموذج الإجابة المحسّنة بصياغتك إنت لا حفظًا.",
        drill,
      ],
    },
    {
      day: 6,
      titleAr: "أغلق فجوة الدرس الأهم",
      tasksAr: [
        `ادرس درس: ${pick(2)?.titleAr ?? ""} وراجع تبويب الأخطاء والملخص فيه.`,
        "راجع سجل أخطائك في ملفي وعلّم «فهمتها خلاص» على اللي أتقنته فعلًا.",
        drill,
      ],
      lessonId: pick(2)?.id,
    },
    {
      day: 7,
      titleAr: "محاكاة كاملة ومراجعة أخيرة",
      tasksAr: [
        "اعمل مقابلة كاملة (HR + فنية + مواقف) على نفس الوظيفة في جلسة واحدة.",
        "راجع أضعف محور ظهر وقارنه بيوم 1 — التحسن لازم يبان في الأرقام.",
        "حدّث الـ CV بالنتيجة واختر 3 شركات حقيقية تقدم لها هذا الأسبوع.",
      ],
    },
  ];
}

export default function SevenDayPlan({
  api,
  weakestAxis,
  initialRoleId,
  onOpenLesson,
}: {
  api: AppApi;
  weakestAxis: InterviewAxis | null;
  initialRoleId?: string | null;
  onOpenLesson?: (lessonId: string) => void;
}) {
  const { isEn } = api;
  const [roleId, setRoleId] = useState<string>(initialRoleId ?? ACCOUNTING_ROLES[0]?.id ?? "");
  const [generated, setGenerated] = useState(false);

  const role = ACCOUNTING_ROLES.find((item) => item.id === roleId);
  const plan = generated && role ? buildSevenDayPlan(role.id, weakestAxis) : [];

  return (
    <section className="space-y-3 rounded-2xl border border-[var(--emg-border)] bg-white p-4">
      <h3 className="flex items-center gap-2 text-sm font-bold text-[var(--emg-ink)]">
        <CalendarRange size={16} aria-hidden="true" className="text-[var(--emg-brand)]" />
        {isEn ? "7-day plan for your target role" : "خطة 7 أيام لوظيفتك المستهدفة"}
      </h3>
      <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
        <label className="block">
          <span className="emg-label">{isEn ? "Target role" : "الوظيفة المستهدفة"}</span>
          <select
            dir="auto"
            className="emg-select w-full max-w-full min-w-0"
            value={roleId}
            onChange={(event) => {
              setRoleId(event.target.value);
              setGenerated(false);
            }}
          >
            {(["A", "B", "C", "D", "E", "F"] as RoleGroup[]).map((group) => (
              <optgroup key={group} label={`${group} · ${ROLE_GROUP_LABELS[group]}`}>
                {ACCOUNTING_ROLES.filter((item) => item.group === group).map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.titleAr} ({item.titleEn})
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={() => setGenerated(true)}
          className="relative z-10 inline-flex min-h-11 cursor-pointer items-center justify-center self-end rounded-xl border border-[#047857] bg-[#047857] px-5 text-xs font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
        >
          {isEn ? "Generate my 7-day plan" : "ولّد خطة الـ 7 أيام"}
        </button>
      </div>
      {weakestAxis ? (
        <p className="text-[11px] leading-relaxed text-[var(--emg-muted)]">
          {isEn ? "Interview drills in this plan target your weakest axis from the simulator." : "تدريبات الإنترفيو في الخطة دي موجّهة لأضعف محور ظهر لك في المحاكي."}
        </p>
      ) : null}

      {plan.length > 0 ? (
        <ol className="grid gap-2 lg:grid-cols-2">
          {plan.map((item) => (
            <li key={item.day} className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
              <p className="flex items-center gap-2 text-xs font-bold text-[var(--emg-ink)]">
                <span className="num-tabular flex h-6 w-6 items-center justify-center rounded-full bg-[#047857] text-[10px] font-bold text-white" dir="ltr">
                  {item.day}
                </span>
                {item.titleAr}
              </p>
              <ul className="mt-1.5 space-y-1">
                {item.tasksAr.map((task) => (
                  <li key={task} className="flex items-start gap-1.5 text-[11px] leading-relaxed text-[var(--emg-ink)]">
                    <Check size={11} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--emg-success)]" />
                    {task}
                  </li>
                ))}
              </ul>
              {item.lessonId && onOpenLesson ? (
                <button
                  type="button"
                  onClick={() => onOpenLesson(item.lessonId!)}
                  className={cn(
                    "mt-2 inline-flex min-h-9 cursor-pointer items-center rounded-lg border border-[#047857]/30 bg-white px-2.5 text-[11px] font-bold text-[#047857] transition hover:bg-[#F2F7F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40",
                  )}
                >
                  {isEn ? "Open the linked lesson" : "افتح الدرس المرتبط"}
                </button>
              ) : null}
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}
