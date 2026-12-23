import { useMemo, useState } from "react";
import { AlertTriangle, Check, FileSearch, PenLine, ShieldAlert } from "lucide-react";
import { ACCOUNTING_ROLES, ROLE_GROUP_LABELS, type RoleGroup } from "@/data/accountingRoles";
import { CV_EXAMPLES, GROUP_KEYWORDS, RED_FLAGS } from "@/data/jobReadyData";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   CvToolsPanel — أدوات تجهيز وتحسين الـ CV (محلي 100%)
   Before/after examples, ATS keyword bank for the 24 roles (A-F), a fully
   local CV-vs-job-ad checker, and a job-ad red-flags guide.
   ========================================================================== */

const GROUPS: RoleGroup[] = ["A", "B", "C", "D", "E", "F"];

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");
}

export default function CvToolsPanel({ api }: { api: AppApi }) {
  const { isEn } = api;
  const [group, setGroup] = useState<RoleGroup>("A");
  const groupRoles = ACCOUNTING_ROLES.filter((role) => role.group === group);
  const [roleId, setRoleId] = useState<string>(groupRoles[0]?.id ?? "");
  const role = ACCOUNTING_ROLES.find((item) => item.id === roleId) ?? groupRoles[0];

  const [cvText, setCvText] = useState("");
  const [adText, setAdText] = useState("");
  const [checkedFlags, setCheckedFlags] = useState<string[]>([]);

  const analysis = useMemo(() => {
    if (!adText.trim()) return null;
    const universe = new Set<string>();
    for (const keywords of Object.values(GROUP_KEYWORDS)) {
      for (const word of [...keywords.ar, ...keywords.en]) universe.add(word);
    }
    for (const item of ACCOUNTING_ROLES) {
      for (const skill of item.skills) universe.add(skill);
      for (const title of item.alternateTitles) universe.add(title);
    }
    const adNorm = normalizeText(adText);
    const cvNorm = normalizeText(cvText);
    const adKeywords = Array.from(universe).filter((word) => adNorm.includes(normalizeText(word)));
    const found = adKeywords.filter((word) => cvNorm.includes(normalizeText(word)));
    const missing = adKeywords.filter((word) => !cvNorm.includes(normalizeText(word)));
    const coverage = adKeywords.length > 0 ? Math.round((found.length / adKeywords.length) * 100) : 0;
    const hasNumbers = /\d/.test(cvText);
    const suggestions: string[] = [];
    if (missing.length > 0) suggestions.push(`أضف الكلمات الناقصة داخل نقاط خبرة حقيقية لا كقائمة منفصلة: ${missing.slice(0, 6).join("، ")}.`);
    if (!hasNumbers) suggestions.push("لا توجد أرقام في الـ CV: كمّم نتائجك (عدد قيود، نسب توفير، زمن إقفال، عدد عملاء).");
    if (cvText.trim().length < 200) suggestions.push("الـ CV قصير جدًا: أضف قسم خبرات/تدريب بنقاط مخرجات لا وصف مهام عام.");
    if (coverage >= 70) suggestions.push("التطابق قوي: ركّز الآن على ترتيب الكلمات الأهم في أعلى الخبرات وطابق مسمى الوظيفة المستهدفة.");
    if (suggestions.length === 0) suggestions.push("عدّل مسمى وظيفتك المستهدفة ليطابق مسمى الإعلان حرفيًا إن كان صادقًا لخبرتك.");
    return { adKeywords, found, missing, coverage, suggestions };
  }, [adText, cvText]);

  const toggleFlag = (id: string) =>
    setCheckedFlags((previous) =>
      previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id],
    );

  return (
    <section className="space-y-4">
      <h2 className="flex items-center gap-2 text-base font-bold text-[var(--emg-ink)]">
        <PenLine size={17} aria-hidden="true" className="text-[var(--emg-brand)]" />
        {isEn ? "CV preparation tools" : "أدوات تجهيز وتحسين الـ CV"}
      </h2>

      {/* Before / after examples */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-[var(--emg-ink)]">{isEn ? "Before / after for fresh graduates" : "أمثلة قبل وبعد لحديثي التخرج"}</p>
        <div className="grid gap-2 lg:grid-cols-2">
          {CV_EXAMPLES.map((example) => (
            <article key={example.id} className="rounded-2xl border border-[var(--emg-border)] bg-white p-3.5">
              <p className="text-[11px] font-bold text-[var(--emg-brand)]">{example.contextAr}</p>
              <p className="mt-2 rounded-lg border border-[#f3c9c7] bg-[#FDECEC] px-2.5 py-2 text-[11px] leading-relaxed text-[var(--emg-ink)]">
                <span className="font-bold text-[#B42E2A]">{isEn ? "Before: " : "قبل: "}</span>
                {example.beforeAr}
              </p>
              <p className="mt-1.5 rounded-lg border border-[#c7e6d5] bg-[var(--emg-success-bg)] px-2.5 py-2 text-[11px] leading-relaxed text-[var(--emg-ink)]">
                <span className="font-bold text-[var(--emg-success)]">{isEn ? "After: " : "بعد: "}</span>
                {example.afterAr}
              </p>
              <p className="mt-1.5 text-[10px] leading-relaxed text-[var(--emg-muted)]">{example.whyAr}</p>
            </article>
          ))}
        </div>
      </div>

      {/* ATS keyword bank per role (A-F) */}
      <div className="rounded-2xl border border-[var(--emg-border)] bg-white p-4">
        <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--emg-ink)]">
          <FileSearch size={14} aria-hidden="true" className="text-[var(--emg-brand)]" />
          {isEn ? "ATS keyword bank — 24 roles in groups A-F" : "بنك كلمات ATS — الـ 24 وظيفة في المجموعات A–F"}
        </p>
        <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label={isEn ? "Role group" : "مجموعة الوظائف"}>
          {GROUPS.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={group === item}
              onClick={() => {
                setGroup(item);
                const first = ACCOUNTING_ROLES.find((roleItem) => roleItem.group === item);
                if (first) setRoleId(first.id);
              }}
              className={cn(
                "relative z-10 inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border px-3 text-[11px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B4E]/40",
                group === item
                  ? "border-[#174B4E] bg-[#174B4E] text-white"
                  : "border-[var(--emg-border)] bg-white text-[var(--emg-ink)] hover:border-[#174B4E]/40",
              )}
            >
              <span dir="ltr" className="num-tabular">{item}</span> · {ROLE_GROUP_LABELS[item]}
            </button>
          ))}
        </div>
        <label className="mt-2 block">
          <span className="emg-label">{isEn ? "Role" : "الوظيفة"}</span>
          <select
            className="emg-select"
            value={role?.id ?? ""}
            onChange={(event) => setRoleId(event.target.value)}
            aria-label={isEn ? "Choose role" : "اختار الوظيفة"}
          >
            {groupRoles.map((item) => (
              <option key={item.id} value={item.id}>
                {item.titleAr} ({item.titleEn})
              </option>
            ))}
          </select>
        </label>
        {role ? (
          <div className="mt-3 space-y-2.5">
            <div>
              <p className="text-[11px] font-bold text-[var(--emg-muted)]">{isEn ? "Arabic keywords" : "كلمات عربية مطلوبة"}</p>
              <div className="mt-1 flex flex-wrap gap-1">
                {Array.from(new Set([...GROUP_KEYWORDS[group].ar, ...role.skills])).map((word) => (
                  <span key={word} className="emg-badge">{word}</span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-[11px] font-bold text-[var(--emg-muted)]">{isEn ? "Professional terms used in ads" : "المصطلح المهني في الإعلانات"}</p>
              <div className="mt-1 flex flex-wrap gap-1">
                {Array.from(new Set([...GROUP_KEYWORDS[group].en, ...role.alternateTitles, ...role.toolsCategory])).map((word) => (
                  <span key={word} dir="ltr" className="emg-badge num-tabular">{word}</span>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Local CV vs job-ad checker */}
      <div className="rounded-2xl border border-[var(--emg-border)] bg-white p-4">
        <p className="text-xs font-bold text-[var(--emg-ink)]">
          {isEn ? "CV checker against a job ad (100% local)" : "فاحص CV مقابل الإعلان (محلي 100%)"}
        </p>
        <div className="mt-2.5 grid gap-2 lg:grid-cols-2">
          <label className="block">
            <span className="emg-label">{isEn ? "Your CV text or bullets" : "نص الـ CV أو نقاطه"}</span>
            <textarea
              className="emg-textarea min-h-32"
              value={cvText}
              onChange={(event) => setCvText(event.target.value)}
              placeholder={isEn ? "Paste your CV bullets here…" : "الصق نقاط الـ CV هنا…"}
            />
          </label>
          <label className="block">
            <span className="emg-label">{isEn ? "Job ad text" : "نص إعلان الوظيفة"}</span>
            <textarea
              className="emg-textarea min-h-32"
              value={adText}
              onChange={(event) => setAdText(event.target.value)}
              placeholder={isEn ? "Paste the job ad here…" : "الصق نص الإعلان هنا…"}
            />
          </label>
        </div>
        {analysis ? (
          <div className="mt-3 space-y-2.5">
            <div className="flex items-center gap-3">
              <span dir="ltr" className="num-tabular text-2xl font-bold text-[#174B4E]">
                {analysis.coverage}%
              </span>
              <div className="emg-progress-track h-2 flex-1">
                <span className="emg-progress-fill" style={{ transform: `scaleX(${analysis.coverage / 100})` }} />
              </div>
              <span className="text-[11px] font-semibold text-[var(--emg-muted)]">
                {isEn ? "Approximate match" : "تطابق تقريبي"}
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--emg-muted)]">
              {isEn
                ? `Keywords detected in the ad: ${analysis.adKeywords.length}. This is a local keyword estimate, not a recruiter decision.`
                : `كلمات رصدناها في الإعلان: ${analysis.adKeywords.length}. دي نسبة كلمات تقريبية محلية مش قرار مسؤول توظيف.`}
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-xl border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-3">
                <p className="text-[11px] font-bold text-[var(--emg-success)]">{isEn ? "Found in your CV" : "موجودة عندك"}</p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {analysis.found.length > 0 ? analysis.found.map((word) => (
                    <span key={word} className="emg-badge emg-badge-success"><Check size={9} aria-hidden="true" />{word}</span>
                  )) : <span className="text-[11px] text-[var(--emg-muted)]">—</span>}
                </div>
              </div>
              <div className="rounded-xl border border-[#f3c9c7] bg-[#FDECEC] p-3">
                <p className="text-[11px] font-bold text-[#B42E2A]">{isEn ? "Missing" : "ناقصة"}</p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {analysis.missing.length > 0 ? analysis.missing.map((word) => (
                    <span key={word} className="emg-badge emg-badge-danger">{word}</span>
                  )) : <span className="text-[11px] text-[var(--emg-muted)]">—</span>}
                </div>
              </div>
            </div>
            <ul className="space-y-1">
              {analysis.suggestions.map((suggestion) => (
                <li key={suggestion} className="flex items-start gap-1.5 text-[11px] leading-relaxed text-[var(--emg-ink)]">
                  <Check size={12} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--emg-success)]" />
                  {suggestion}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="mt-2 text-[11px] leading-relaxed text-[var(--emg-muted)]">
            {isEn ? "Paste a job ad to see your match instantly — nothing leaves this device." : "الصق نص إعلان وهنحسب تطابقك فورًا — مفيش أي حاجة بتخرج من جهازك."}
          </p>
        )}
      </div>

      {/* Red flags guide */}
      <div className="rounded-2xl border border-[var(--emg-border)] bg-white p-4">
        <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--emg-ink)]">
          <ShieldAlert size={14} aria-hidden="true" className="text-[#B42E2A]" />
          {isEn ? "Red flags in job ads and companies" : "كشف علامات الخطر في إعلانات الوظائف والشركات"}
        </p>
        <p className="num-tabular mt-1 text-[11px] font-semibold text-[var(--emg-muted)]" dir="ltr">
          {checkedFlags.length} / {RED_FLAGS.length}
        </p>
        <div className="mt-2 space-y-1.5">
          {RED_FLAGS.map((flag) => {
            const checked = checkedFlags.includes(flag.id);
            return (
              <label
                key={flag.id}
                className={cn(
                  "flex cursor-pointer items-start gap-2 rounded-xl border px-3 py-2.5 text-[11px] leading-relaxed transition",
                  checked ? "border-[#B42E2A]/40 bg-[#FFF5F5]" : "border-[var(--emg-border)] bg-white hover:border-[#174B4E]/30",
                )}
              >
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#B42E2A]"
                  checked={checked}
                  onChange={() => toggleFlag(flag.id)}
                />
                <span className="min-w-0">
                  <span className="block font-bold text-[var(--emg-ink)]">{flag.flagAr}</span>
                  <span className="mt-0.5 block text-[var(--emg-muted)]">{flag.whyAr}</span>
                  <span className="mt-0.5 block font-semibold text-[#B42E2A]">
                    <AlertTriangle size={10} aria-hidden="true" className="me-0.5 inline-block" />
                    {flag.actionAr}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
        {checkedFlags.length > 0 ? (
          <p className="mt-2 rounded-lg border border-[#B42E2A]/30 bg-[#FFF5F5] px-3 py-2 text-[11px] font-bold leading-relaxed text-[#B42E2A]">
            {isEn
              ? "You marked real danger signs. Pause, verify the company, and never pay or sign blank papers."
              : "علّمت على علامات خطر حقيقية. وقّف، اتحقق من الشركة، وممنوع تدفع أو توقّع على بياض."}
          </p>
        ) : null}
      </div>
    </section>
  );
}
