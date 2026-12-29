import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Briefcase,
  CalendarDays,
  Check,
  ChevronDown,
  FileText,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Wrench,
  X,
} from "lucide-react";
import Drawer from "@/components/common/Drawer";
import CareerDossierPanel from "@/components/references/CareerDossierPanel";
import {
  ACCOUNTING_ROLES,
  CAREER_LADDER,
  CAREER_LADDER_NOTE_AR,
  CAREER_LADDER_NOTE_EN,
  ROLE_DISCLAIMER_AR,
  ROLE_DISCLAIMER_EN,
  ROLE_GROUP_LABELS,
  ROLE_LEVEL_LABELS,
  type AccountingRole,
  type RoleGroup,
} from "@/data/accountingRoles";
import { normalizeDigits } from "@/utils/money";
import { setTargetCareerRole } from "@/utils/careerChecklist";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   RolesDirectoryView — searchable/filterable 24-role grid + career ladder.
   Role detail drawer with the "حددها كوظيفتي المستهدفة" primary action.
   ========================================================================== */

const GROUPS: ("all" | RoleGroup)[] = ["all", "A", "B", "C", "D", "E", "F"];

export default function RolesDirectoryView({
  api,
  onOpenLesson,
}: {
  api: AppApi;
  onOpenLesson?: (lessonId: string) => void;
}) {
  const { state, isEn } = api;
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [entryOnly, setEntryOnly] = useState(false);
  const [groupFilter, setGroupFilter] = useState<"all" | RoleGroup>("all");
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [collapsedGroups, setCollapsedGroups] = useState<Partial<Record<RoleGroup, boolean>>>({});
  const [guideVisible, setGuideVisible] = useState(true);

  /* Deep link from the lesson popovers / global search (sessionStorage "emg_search_target"). */
  useEffect(() => {
    const apply = () => {
      try {
        const raw = window.sessionStorage.getItem("emg_search_target");
        if (!raw) return;
        const target = JSON.parse(raw) as { kind?: string; id?: string; query?: string };
        if (target.kind !== "role") return;
        window.sessionStorage.removeItem("emg_search_target");
        if (target.id && ACCOUNTING_ROLES.some((role) => role.id === target.id)) setSelectedRoleId(target.id);
      } catch {
        /* nothing to focus */
      }
    };
    apply();
    window.addEventListener("emg-search-target", apply);
    return () => window.removeEventListener("emg-search-target", apply);
  }, []);
  const [ladderOpen, setLadderOpen] = useState(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
    return window.matchMedia("(min-width: 640px)").matches;
  });
  const [ladderFocus, setLadderFocus] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(queryInput), 150);
    return () => window.clearTimeout(timer);
  }, [queryInput]);

  const filtered = useMemo(() => {
    const normalized = normalizeDigits(query).trim().toLowerCase();
    return ACCOUNTING_ROLES.filter((role) => {
      if (entryOnly && !role.entryFriendly) return false;
      if (groupFilter !== "all" && role.group !== groupFilter) return false;
      if (!normalized) return true;
      const haystack = [
        role.titleAr,
        role.titleEn,
        ...role.alternateTitles,
        role.summaryAr,
        role.summaryEn,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [query, entryOnly, groupFilter]);

  const selectedRole =
    selectedRoleId === null
      ? null
      : ACCOUNTING_ROLES.find((role) => role.id === selectedRoleId) ?? null;

  const isTarget = selectedRole?.id === state.targetRoleId;
  const focusNode = ladderFocus
    ? CAREER_LADDER.find((node) => node.id === ladderFocus) ?? null
    : null;

  const clearFilters = () => {
    setQueryInput("");
    setQuery("");
    setEntryOnly(false);
    setGroupFilter("all");
  };

  const selectTargetRole = (role: AccountingRole) => {
    setTargetCareerRole(api, role.id, role.titleAr, role.titleEn);
  };

  return (
    <div className="space-y-4">
      {/* Dismissible 3-step quick guide */}
      {guideVisible ? (
        <section className="emg-card emg-card-pad">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="emg-section-title">
                <Sparkles size={16} aria-hidden="true" />
                {isEn ? "How to use the directory" : "إزاي تستخدم الدليل؟"}
              </h2>
              <ol className="mt-2 grid gap-2 sm:grid-cols-3">
                <li className="flex items-start gap-2 text-xs text-[var(--emg-muted)]">
                  <span className="num-tabular flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--emg-brand)] text-[10px] font-bold text-white" dir="ltr">
                    1
                  </span>
                  <span>{isEn ? "Search or filter" : "ابحث أو فلتر"}</span>
                </li>
                <li className="flex items-start gap-2 text-xs text-[var(--emg-muted)]">
                  <span className="num-tabular flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--emg-brand)] text-[10px] font-bold text-white" dir="ltr">
                    2
                  </span>
                  <span>{isEn ? "Open the role for details" : "افتح الوظيفة للتفاصيل"}</span>
                </li>
                <li className="flex items-start gap-2 text-xs text-[var(--emg-muted)]">
                  <span className="num-tabular flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--emg-brand)] text-[10px] font-bold text-white" dir="ltr">
                    3
                  </span>
                  <span>{isEn ? "Set it as your target career path" : "اضغط «اعتمد كمساري الوظيفي المستهدف»"}</span>
                </li>
              </ol>
            </div>
            <button
              type="button"
              className="emg-icon-btn shrink-0"
              onClick={() => setGuideVisible(false)}
              aria-label={isEn ? "Dismiss guide" : "إخفاء الشريط"}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : null}

      {/* Search + filters */}
      <section className="emg-card emg-card-pad">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="emg-section-title">
            <Briefcase size={17} aria-hidden="true" />
            {isEn ? "24 Accounting Roles" : "دليل الـ 24 وظيفة محاسبية"}
          </h2>
          <span className="num-tabular emg-badge" dir="ltr">
            {filtered.length} / {ACCOUNTING_ROLES.length}
          </span>
        </div>

        <div className="relative mt-3">
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--emg-muted)]"
          />
          <input
            className="emg-input pe-10"
            value={queryInput}
            onChange={(event) => setQueryInput(event.target.value)}
            placeholder={isEn ? "Search AR / EN / alternate titles…" : "ابحث بالعربي أو الإنجليزي أو المسميات البديلة…"}
            aria-label={isEn ? "Search roles" : "بحث في الوظائف"}
          />
          {queryInput ? (
            <button
              type="button"
              className="absolute end-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--emg-muted)] hover:bg-[var(--emg-surface-alt)]"
              onClick={() => {
                setQueryInput("");
                setQuery("");
              }}
              aria-label={isEn ? "Clear search" : "مسح البحث"}
            >
              <X size={15} aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="mt-2 flex flex-wrap gap-1.5">
          <button
            type="button"
            className="emg-chip"
            data-active={entryOnly}
            onClick={() => setEntryOnly((value) => !value)}
            aria-pressed={entryOnly}
          >
            <Sparkles size={13} aria-hidden="true" />
            {isEn ? "Friendly for fresh grads" : "مبتدئ مناسب لحديثي التخرج"}
          </button>
          {GROUPS.map((group) => (
            <button
              key={group}
              type="button"
              className="emg-chip"
              data-active={groupFilter === group}
              onClick={() => setGroupFilter(group)}
              aria-pressed={groupFilter === group}
            >
              {group === "all"
                ? isEn
                  ? "All groups"
                  : "الكل"
                : isEn
                  ? `Group ${group}`
                  : `مجموعة ${group} · ${ROLE_GROUP_LABELS[group]}`}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="mt-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-4 text-center">
            <p className="text-sm font-bold text-[var(--emg-ink)]">
              {isEn ? "No roles match" : "مفيش وظائف مطابقة"}
            </p>
            <p className="mt-1 text-xs text-[var(--emg-muted)]">
              {isEn ? "Try a different search or filter." : "جرّب بحث أو فلترة تانية."}
            </p>
            <button type="button" className="emg-btn emg-btn-secondary mt-3" onClick={clearFilters}>
              {isEn ? "Clear search & filters" : "مسح البحث والفلترة"}
            </button>
          </div>
        ) : null}
      </section>

      {/* Career Ladder strip */}
      <section className="emg-card overflow-hidden">
        <button
          type="button"
          className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-start"
          onClick={() => setLadderOpen((open) => !open)}
          aria-expanded={ladderOpen}
        >
          <span className="flex items-center gap-2">
            <ArrowLeft size={17} aria-hidden="true" className="text-[var(--emg-secondary)] rtl:rotate-180" />
            <span>
              <span className="block text-sm font-bold text-[var(--emg-ink)]">
                {isEn ? "Career ladder (6 rungs)" : "السلم الوظيفي (6 محطات)"}
              </span>
              <span className="block text-[11px] font-normal text-[var(--emg-muted)]">
                {isEn ? "Tap a rung for a one-line focus summary." : "اضغط على محطة لعرض ملخص تركيزها في سطر."}
              </span>
            </span>
          </span>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={cn("shrink-0 transition-transform", ladderOpen ? "rotate-180" : "rotate-0")}
          />
        </button>

        <div className="accordion-body" data-open={ladderOpen}>
          <div className="accordion-inner">
            <div className="border-t border-[var(--emg-border)] p-3">
              <div className="flex flex-wrap gap-1.5">
                {CAREER_LADDER.map((node) => {
                  const active = ladderFocus === node.id;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setLadderFocus((current) => (current === node.id ? null : node.id))}
                      aria-pressed={active}
                      className={cn(
                        "flex min-h-11 items-center gap-2 rounded-full border px-2.5 text-xs font-semibold transition-colors",
                        active
                          ? "border-[var(--emg-brand)] bg-[var(--emg-brand)] text-white"
                          : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-ink)] hover:border-[var(--emg-secondary)]",
                      )}
                    >
                      <span
                        className="num-tabular flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold"
                        style={{
                          background: active ? "rgba(255,255,255,0.18)" : "var(--emg-surface-alt)",
                          color: active ? "#FFFFFF" : "var(--emg-brand)",
                        }}
                        dir="ltr"
                      >
                        {node.step}
                      </span>
                      {isEn ? node.titleEn : node.titleAr}
                    </button>
                  );
                })}
              </div>
              {focusNode ? (
                <p className="fade-in mt-2 rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2.5 text-xs text-[var(--emg-muted)]">
                  {isEn ? focusNode.focusEn : focusNode.focusAr}
                </p>
              ) : null}
              <p className="mt-2 text-[10px] leading-relaxed text-[var(--emg-muted)]">
                {isEn ? CAREER_LADDER_NOTE_EN : CAREER_LADDER_NOTE_AR}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Roles grouped A-F — each group collapsible, search/filter aware */}
      {filtered.length > 0 ? (
        <div className="space-y-3">
          {(["A", "B", "C", "D", "E", "F"] as RoleGroup[]).map((group) => {
            const groupRoles = filtered.filter((role) => role.group === group);
            if (groupRoles.length === 0) return null;
            const collapsed = Boolean(collapsedGroups[group]) && !query && groupFilter === "all";
            return (
              <section key={group} className="emg-card overflow-hidden">
                <button
                  type="button"
                  onClick={() =>
                    setCollapsedGroups((previous) => ({ ...previous, [group]: !previous[group] }))
                  }
                  aria-expanded={!collapsed}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-start transition hover:bg-[var(--emg-surface-alt)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="num-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#047857] text-[11px] font-bold text-white" dir="ltr">
                      {group}
                    </span>
                    <span className="truncate text-sm font-bold text-[var(--emg-ink)]">
                      {ROLE_GROUP_LABELS[group]}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <span className="num-tabular emg-badge" dir="ltr">
                      {groupRoles.length}
                    </span>
                    <ChevronDown
                      size={17}
                      aria-hidden="true"
                      className={cn("text-[var(--emg-muted)] transition-transform", collapsed ? "rotate-0" : "rotate-180")}
                    />
                  </span>
                </button>
                <div className="accordion-body" data-open={!collapsed}>
                  <div className="accordion-inner">
                    <div className="grid gap-3 border-t border-[var(--emg-border)] p-3 sm:grid-cols-2 lg:grid-cols-3">
                      {groupRoles.map((role) => {
                        const target = state.targetRoleId === role.id;
                        return (
                          <button
                            key={role.id}
                            type="button"
                            onClick={() => setSelectedRoleId(role.id)}
                            className={cn(
                              "flex cursor-pointer flex-col gap-2 rounded-xl border bg-white p-3.5 text-start transition hover:border-[#047857]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.99]",
                              target ? "border-[var(--emg-brand)]" : "border-[var(--emg-border)]",
                            )}
                          >
                            <span className="flex flex-wrap gap-1">
                              <span className="emg-badge">
                                {isEn ? ROLE_LEVEL_LABELS[role.level].en : ROLE_LEVEL_LABELS[role.level].ar}
                              </span>
                              {role.entryFriendly ? (
                                <span className="emg-badge emg-badge-success">
                                  <Check size={10} aria-hidden="true" />
                                  {isEn ? "Fresh grad friendly" : "مناسب للبداية"}
                                </span>
                              ) : null}
                            </span>
                            <span className="block">
                              <span className="block text-sm font-bold leading-snug text-[var(--emg-ink)]">
                                {isEn ? role.titleEn : role.titleAr}
                              </span>
                              <span className="mt-0.5 block text-[10px] leading-relaxed text-[var(--emg-muted)]" dir={isEn ? "rtl" : "ltr"}>
                                {isEn ? role.titleAr : role.titleEn}
                              </span>
                            </span>
                            <span className="block text-xs leading-relaxed text-[var(--emg-muted)]">
                              {isEn ? role.summaryEn : role.summaryAr}
                            </span>
                            {target ? (
                              <span className="emg-badge emg-badge-success mt-auto w-fit">
                                <Check size={11} aria-hidden="true" />
                                {isEn ? "My target role ✓" : "وظيفتي المستهدفة ✓"}
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      ) : null}

      {/* Role detail drawer */}
      <Drawer
        open={selectedRole !== null}
        onClose={() => setSelectedRoleId(null)}
        title={selectedRole ? (isEn ? selectedRole.titleEn : selectedRole.titleAr) : ""}
        subtitle={
          selectedRole
            ? `${selectedRole.code} · ${isEn ? selectedRole.titleAr : selectedRole.titleEn}`
            : undefined
        }
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" className="emg-btn emg-btn-secondary" onClick={() => setSelectedRoleId(null)}>
              {isEn ? "Close" : "إغلاق"}
            </button>
          </div>
        }
      >
        {selectedRole ? (
          <RoleDetail
            api={api}
            role={selectedRole}
            isEn={isEn}
            isTarget={isTarget}
            onSelectTarget={() => selectTargetRole(selectedRole)}
            onOpenLesson={onOpenLesson}
          />
        ) : null}
      </Drawer>
    </div>
  );
}

function RoleDetail({
  api,
  role,
  isEn,
  isTarget,
  onSelectTarget,
  onOpenLesson,
}: {
  api: AppApi;
  role: AccountingRole;
  isEn: boolean;
  isTarget: boolean;
  onSelectTarget: () => void;
  onOpenLesson?: (lessonId: string) => void;
}) {
  return (
    <div className="space-y-3">
      <CareerDossierPanel
        api={api}
        dossierId={role.id}
        titleAr={role.titleAr}
        titleEn={role.titleEn}
        onOpenLesson={onOpenLesson}
      />

      {role.marketNote ? (
        <div className="emg-banner-warning flex items-start gap-2">
          <span aria-hidden="true">⚠</span>
          <p>{role.marketNote}</p>
        </div>
      ) : null}

      <details className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
        <summary className="cursor-pointer text-xs font-bold text-[var(--emg-ink)]">
          {isEn
            ? "Quick bilingual directory card (AR / EN)"
            : "البطاقة المختصرة للدليل (عربي / إنجليزي)"}
        </summary>
        <div className="mt-3 space-y-3">
      <div className="flex flex-wrap gap-1">
        <span className="emg-badge">
          {isEn ? `Group ${role.group}` : `مجموعة ${role.group}`} · {role.groupLabelAr}
        </span>
        <span className="emg-badge">
          {isEn ? ROLE_LEVEL_LABELS[role.level].en : ROLE_LEVEL_LABELS[role.level].ar}
        </span>
        {role.entryFriendly ? (
          <span className="emg-badge emg-badge-success">
            <Check size={10} aria-hidden="true" />
            {isEn ? "Fresh grad friendly" : "مناسب لحديثي التخرج"}
          </span>
        ) : null}
        {isTarget ? (
          <span className="emg-badge emg-badge-success">
            <Check size={11} aria-hidden="true" />
            {isEn ? "My target ✓" : "وظيفتي المستهدفة ✓"}
          </span>
        ) : null}
      </div>

      <p className="text-sm leading-relaxed text-[var(--emg-ink)]">{isEn ? role.summaryEn : role.summaryAr}</p>
      {isEn ? null : (
        <p className="text-xs leading-relaxed text-[var(--emg-muted)]" dir="ltr">
          {role.summaryEn}
        </p>
      )}

      <div className="grid gap-2 sm:grid-cols-3">
        <TaskList title={isEn ? "Daily tasks" : "المهام اليومية"} items={role.dailyTasks} isEn={isEn} icon />
        <TaskList title={isEn ? "Weekly tasks" : "المهام الأسبوعية"} items={role.weeklyTasks} isEn={isEn} icon />
        <TaskList title={isEn ? "Monthly tasks" : "المهام الشهرية"} items={role.monthlyTasks} isEn={isEn} icon />
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--emg-ink)]">
            <FileText size={13} aria-hidden="true" />
            {isEn ? "Documents" : "المستندات"}
          </p>
          <ul className="mt-1.5 space-y-1 text-xs text-[var(--emg-muted)]">
            {role.documents.map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--emg-ink)]">
            <Wrench size={13} aria-hidden="true" />
            {isEn ? "Skills & tools" : "المهارات والأدوات"}
          </p>
          <ul className="mt-1.5 space-y-1 text-xs text-[var(--emg-muted)]">
            {role.skills.map((item) => (
              <li key={item}>• {item}</li>
            ))}
            {role.toolsCategory.map((item) => (
              <li key={item} className="font-semibold text-[var(--emg-brand)]">
                ▸ {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
        <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--emg-danger-text)]">
          <AlertTriangle size={13} aria-hidden="true" />
          {isEn ? "Fresh grad mistakes to avoid" : "أخطاء شائعة لحديثي التخرج"}
        </p>
        <ul className="mt-1.5 space-y-1 text-xs text-[var(--emg-ink)]">
          {role.freshGradMistakes.map((item) => (
            <li key={item}>• {item}</li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-3">
        <p className="text-[11px] font-bold text-[var(--emg-success)]">
          {isEn ? "Next step" : "الخطوة القادمة"}
        </p>
        <p className="mt-1 text-xs font-semibold text-[var(--emg-ink)]">
          {isEn ? role.nextStep : role.nextStep}
        </p>
      </div>

      <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
        <p className="text-[11px] font-bold text-[var(--emg-ink)]">
          {isEn ? "Related EMG Trading accounts" : "الحسابات المرتبطة في EMG Trading"}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {role.relatedCoaCodes.map((code) => (
            <span key={code} className="emg-badge num-tabular" dir="ltr">
              {code}
            </span>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-[var(--emg-muted)]">{role.relatedPhaseNote}</p>
      </div>

      {role.marketNote ? (
        <div className="emg-banner-warning flex items-start gap-2">
          <span aria-hidden="true">⚠</span>
          <p>{role.marketNote}</p>
        </div>
      ) : null}

      <div className="emg-banner-warning flex items-start gap-2">
        <ShieldCheck size={15} aria-hidden="true" className="mt-0.5 shrink-0" />
        <p>{isEn ? ROLE_DISCLAIMER_EN : ROLE_DISCLAIMER_AR}</p>
      </div>

      {isTarget ? (
        <div className="fade-in flex items-start gap-3 rounded-xl border border-[var(--emg-success)] bg-[var(--emg-success-bg)] p-3">
          <svg
            className="check-draw h-8 w-8 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--emg-success)"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 12l5 5L20 6" />
          </svg>
          <div>
            <p className="text-sm font-bold text-[var(--emg-success)]">
              {isEn ? "This is your current target role" : "دي وظيفتك المستهدفة الحالية"}
            </p>
            <p className="mt-0.5 text-xs text-[var(--emg-muted)]">
              {isEn
                ? "It appears in My Journey immediately. Switch it from the roles directory whenever you like."
                : "دي بتظهر في تبويب رحلتي فورًا. تقدر تغيرها في أي وقت من دليل الوظائف."}
            </p>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="emg-btn emg-btn-primary w-full"
          onClick={onSelectTarget}
        >
          <Target size={17} aria-hidden="true" />
          {isEn ? "Set as my target career path" : "اعتمد كمساري الوظيفي المستهدف"}
        </button>
      )}

      <p className="flex items-center gap-1.5 text-[10px] text-[var(--emg-muted)]">
        <CalendarDays size={12} aria-hidden="true" />
        {isEn
          ? "Saved locally. No backend, no employment guarantee."
          : "محفوظ محليًا. مفيش سيرفر ولا ضمان توظيف."}
      </p>
        </div>
      </details>
    </div>
  );
}

function TaskList({
  title,
  items,
  isEn,
  icon,
}: {
  title: string;
  items: string[];
  isEn: boolean;
  icon?: boolean;
}) {
  return (
    <div className="rounded-xl border border-[var(--emg-border)] p-3">
      <p className="text-[11px] font-bold text-[var(--emg-ink)]">
        {icon ? <span className="me-1 inline-block h-1.5 w-1.5 rounded-full bg-[var(--emg-secondary)] align-middle" aria-hidden="true" /> : null}
        {title}
      </p>
      <ul className="mt-1.5 space-y-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
        {items.map((item) => (
          <li key={item}>{isEn ? item : item}</li>
        ))}
      </ul>
    </div>
  );
}
