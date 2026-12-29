import CodeText from "@/components/common/CodeText";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  Building2,
  ChevronDown,
  CircleSlash,
  Layers,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import Drawer from "@/components/common/Drawer";
import { Money } from "@/components/common/Amount";
import ImpactSandbox from "@/components/learning/ImpactSandbox";
import JournalLabView from "@/components/workspace/JournalLabView";
import LedgersAndTrialBalanceTab from "@/components/workspace/LedgersAndTrialBalanceTab";
import CompanySimulator from "@/components/simulator/CompanySimulator";
import TrainingTaxStatus from "@/components/common/TrainingTaxStatus";
import {
  BASELINE_ACCOUNTS,
  CATEGORY_META,
  COMPANY_CONFIG,
  RESERVED_EXPANSION_ACCOUNTS,
  ROLE_LABELS,
  ROLE_PERMISSIONS_MATRIX,
  STATEMENT_LABELS,
} from "@/config/emgConfig";
import { formatPercent, normalizeDigits } from "@/utils/money";
import {
  buildOpeningCapitalEntry,
  hasOpeningCapital,
} from "@/engine/openingEntry";
import { getFeedback } from "@/data/egyptianFeedback";
import { cn } from "@/utils/cn";
import type { TabProps } from "@/types/ui";
import { keyForSlug, LAB_SUB_SLUG, type RouteSubProps } from "@/utils/routeHash";
import type { Account, NormalBalance } from "@/types/domain";

/* ==========================================================================
   Tab 2 — المعمل (Workshop)
   EMG Trading company card, interactive 19 baseline + 6 reserved chart of
   accounts, add sub-account form, reserved codes accordion, honest roadmap.
   ========================================================================== */

type FilterMode = "all" | "category" | "contra";

type WorkspaceSection = "company" | "journal" | "ledger" | "simulator";

const WORKSPACE_SECTIONS: {
  id: WorkspaceSection;
  ar: string;
  en: string;
  shortAr: string;
  shortEn: string;
}[] = [
  { id: "company", ar: "الشركة والحسابات", en: "Company & Accounts", shortAr: "الشركة", shortEn: "Company" },
  { id: "journal", ar: "القيود اليومية", en: "Journal Entries", shortAr: "القيود", shortEn: "Journal" },
  { id: "ledger", ar: "الأستاذ وميزان المراجعة", en: "Ledger & Trial Balance", shortAr: "الأستاذ", shortEn: "Ledger" },
  { id: "simulator", ar: "المحاكي", en: "Simulator", shortAr: "المحاكي", shortEn: "Simulator" },
];

interface AccountDraft {
  code: string;
  nameAr: string;
  nameEn: string;
  parentCode: string;
  normalBalance: NormalBalance;
  isContra: boolean;
  descriptionAr: string;
}

const EMPTY_DRAFT: AccountDraft = {
  code: "",
  nameAr: "",
  nameEn: "",
  parentCode: "",
  normalBalance: "debit",
  isContra: false,
  descriptionAr: "",
};

export default function WorkspaceTab({ api, routeSub, onRouteSubChange }: TabProps & RouteSubProps) {
  const { state, isEn, patchState, addAudit, showToast } = api;

  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [filterCategory, setFilterCategory] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [reservedOpen, setReservedOpen] = useState(false);
  const [workspaceSection, setWorkspaceSection] = useState<WorkspaceSection>(
    () => keyForSlug<WorkspaceSection>(LAB_SUB_SLUG, routeSub) ?? "company",
  );

  /* Hash routing: URL → section (back / forward) and section → URL. */
  const reportRouteSub = useRef(onRouteSubChange);
  reportRouteSub.current = onRouteSubChange;
  useEffect(() => {
    const requested = keyForSlug<WorkspaceSection>(LAB_SUB_SLUG, routeSub);
    if (requested) setWorkspaceSection((current) => (current === requested ? current : requested));
  }, [routeSub]);
  useEffect(() => {
    reportRouteSub.current?.(LAB_SUB_SLUG[workspaceSection]);
  }, [workspaceSection]);
  const [ledgerAccountCode, setLedgerAccountCode] = useState<string | null>(
    null,
  );
  const [ledgerLaunchView, setLedgerLaunchView] = useState<"general" | "financial">("general");
  const [coaOpen, setCoaOpen] = useState(false);
  const [impactOpen, setImpactOpen] = useState(false);
  /* Training-company card at the end of the lab — collapsed by default,
     persisted in zerosum_company_open_v1 (independent from progress keys). */
  const [companyOpen, setCompanyOpen] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem("zerosum_company_open_v1") === "1";
    } catch {
      return false;
    }
  });
  const ledgerContentRef = useRef<HTMLDivElement>(null);
  /* One-shot request to open the simulator's own ledger & statements drawer. */
  const [simLedgerRequest, setSimLedgerRequest] = useState(false);

  /* Opening balances (same logic as simulator task 1 / CAP-2026-01): recorded
     automatically the first time the lab opens. The fixed idempotency key makes
     this a no-op once the entry exists (refresh, backup import, re-open) and it
     is re-recorded automatically after "clear all progress". */
  useEffect(() => {
    if (hasOpeningCapital(state.journalEntries ?? [])) return;
    patchState((previous) => {
      const current = previous.journalEntries ?? [];
      if (hasOpeningCapital(current)) return {};
      return { journalEntries: [...current, buildOpeningCapitalEntry()] };
    });
  }, [state.journalEntries, patchState]);

  const openSimulatorLedger = useCallback(() => {
    setWorkspaceSection("simulator");
    if (state.simulatorState?.started) {
      setSimLedgerRequest(true);
    } else {
      showToast(
        isEn
          ? "Start the simulator first — its ledger stays empty until then."
          : "ابدأ المحاكي الأول — دفتره فاضي لحد ما تبدأ.",
        "info",
      );
    }
  }, [state.simulatorState?.started, isEn, showToast]);

  const openLabLedgerStatements = useCallback(() => {
    setLedgerLaunchView("financial");
    setWorkspaceSection("ledger");
  }, []);

  /* Debounced search (150ms) */
  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(queryInput), 150);
    return () => window.clearTimeout(timer);
  }, [queryInput]);

  const allAccounts = useMemo(
    () => [...BASELINE_ACCOUNTS, ...state.customAccounts],
    [state.customAccounts],
  );
  const activeAccounts = useMemo(
    () => allAccounts.filter((account) => account.active),
    [allAccounts],
  );
  const inactiveCustom = useMemo(
    () => state.customAccounts.filter((account) => !account.active),
    [state.customAccounts],
  );
  const activeByCode = useMemo(
    () => new Map(activeAccounts.map((account) => [account.code, account])),
    [activeAccounts],
  );
  const childrenByParent = useMemo(() => {
    const map = new Map<string, Account[]>();
    for (const account of activeAccounts) {
      if (!account.parentCode) continue;
      const list = map.get(account.parentCode) ?? [];
      list.push(account);
      map.set(account.parentCode, list);
    }
    map.forEach((list) => list.sort((a, b) => a.code.localeCompare(b.code)));
    return map;
  }, [activeAccounts]);
  const roots = useMemo(
    () =>
      activeAccounts
        .filter((account) => !account.parentCode || !activeByCode.has(account.parentCode))
        .sort((a, b) => a.code.localeCompare(b.code)),
    [activeAccounts, activeByCode],
  );

  /* Search normalization: Latin + Arabic-Indic digits, case folding, and
     Arabic letter unification (hamza forms, ة/ه, ى/ي) with diacritics and
     tatweel stripped, so Arabic and English names and codes match alike. */
  const normalizeSearchText = useCallback((value: string) => {
    return normalizeDigits(value)
      .toLowerCase()
      .replace(/[\u064B-\u0652\u0640]/g, "")
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .trim();
  }, []);

  const normalizedQuery = useMemo(
    () => normalizeSearchText(query),
    [query, normalizeSearchText],
  );

  /* Precomputed search index — built once per account list, not per keystroke. */
  const accountSearchIndex = useMemo(() => {
    const index = new Map<string, string>();
    for (const account of activeAccounts) {
      index.set(
        account.code,
        normalizeSearchText(
          [account.code, account.nameAr, account.nameEn, ...account.synonymsAr].join(" "),
        ),
      );
    }
    return index;
  }, [activeAccounts, normalizeSearchText]);

  const filteredAccounts = useMemo(() => {
    return activeAccounts
      .filter((account) => {
        if (filterMode === "category" && account.category !== filterCategory) return false;
        if (filterMode === "contra" && !account.isContra) return false;
        if (!normalizedQuery) return true;
        return (accountSearchIndex.get(account.code) ?? "").includes(normalizedQuery);
      })
      .sort((a, b) => a.code.localeCompare(b.code));
  }, [activeAccounts, filterMode, filterCategory, normalizedQuery, accountSearchIndex]);

  const isFiltering = Boolean(normalizedQuery) || filterMode !== "all";
  const selectedAccount =
    selectedCode === null ? null : allAccounts.find((account) => account.code === selectedCode) ?? null;

  const permissions = ROLE_PERMISSIONS_MATRIX[state.demoRole];
  const workspaceIndex = Math.max(
    0,
    WORKSPACE_SECTIONS.findIndex((item) => item.id === workspaceSection),
  );

  const clearFilters = () => {
    setQueryInput("");
    setQuery("");
    setFilterMode("all");
  };

  const openAccount = useCallback((code: string) => setSelectedCode(code), []);

  const renderAccountTree = (account: Account, depth: number): ReactNode => (
    <div key={account.code}>
      <AccountRow account={account} depth={depth} isEn={isEn} onOpen={openAccount} />
      {(childrenByParent.get(account.code) ?? []).map((child) =>
        renderAccountTree(child, depth + 1),
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      {/* ---------------- Workspace sub-navigation (4 sections) ---------------- */}
      <section className="emg-card p-2">
        <div className="relative grid grid-cols-4 rounded-full border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-1">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1 top-1 rounded-full bg-[var(--emg-brand)]"
            style={{
              insetInlineStart: 4,
              width: "calc((100% - 8px) / 4)",
              transition: "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
              transform: `translateX(${(isEn ? workspaceIndex : -workspaceIndex) * 100}%)`,
            }}
          />
          {WORKSPACE_SECTIONS.map((item) => {
            const active = item.id === workspaceSection;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => { if (item.id === "ledger") setLedgerLaunchView("general"); setWorkspaceSection(item.id); if (item.id === "simulator") showToast(getFeedback("workspace", state.explanationTone, isEn), "info"); }}
                aria-pressed={active}
                className={cn(
                  "relative z-10 flex min-h-11 items-center justify-center rounded-full px-1 text-[11px] font-bold transition-colors",
                  active ? "text-white" : "text-[var(--emg-muted)]",
                )}
              >
                <span className="hidden truncate sm:inline">{isEn ? item.en : item.ar}</span>
                <span className="truncate sm:hidden">{isEn ? item.shortEn : item.shortAr}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-2 w-full max-w-none px-2 pb-1 text-right text-xs leading-relaxed text-slate-600 sm:text-[13px]">
          {isEn
            ? workspaceSection === "company"
              ? "Chart of accounts and the EMG Trading training company — start here."
              : workspaceSection === "journal"
                ? "Write your daily entries and check they balance before posting."
                : workspaceSection === "ledger"
                  ? "Ledger, trial balance, and financial statements from your posted entries."
                  : "EMG Trading simulation tasks step by step, plus the live impact sandbox."
            : workspaceSection === "company"
              ? "دليل الحسابات وشركة التدريب EMG Trading — ابدأ من هنا."
              : workspaceSection === "journal"
                ? "اكتب قيودك اليومية وتأكد من توازنها قبل الترحيل."
                : workspaceSection === "ledger"
                  ? "الأستاذ وميزان المراجعة والقوائم المالية من قيودك المرحّلة."
                  : "مهام محاكاة EMG Trading خطوة بخطوة، مع محوّل الأثر اللحظي."}
        </p>
      </section>

      {workspaceSection === "company" ? (
        <>

      {/* ---------------- Chart of accounts (collapsible, collapsed by default) ---------------- */}
      <section className="emg-card overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 px-4 py-2.5">
          <button
            type="button"
            onClick={() => setCoaOpen((open) => !open)}
            aria-expanded={coaOpen}
            className="flex min-h-12 min-w-0 flex-1 cursor-pointer items-center justify-between gap-3 rounded-xl px-1 py-1 text-start transition hover:bg-[var(--emg-surface-alt)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
          >
            <span className="min-w-0">
              <span className="emg-section-title">
                <Layers size={17} aria-hidden="true" />
                {isEn ? "Chart of Accounts" : "دليل الحسابات"}
              </span>
              <span className="mt-0.5 block text-xs leading-relaxed text-[var(--emg-muted)]">
                {isEn
                  ? "Interactive viewer · click any account for its anatomy."
                  : "عارض تفاعلي · اضغط على أي حساب لعرض تفصيله."}
              </span>
            </span>
            <ChevronDown
              size={18}
              aria-hidden="true"
              className={cn("shrink-0 text-[var(--emg-muted)] transition-transform", coaOpen ? "rotate-180" : "rotate-0")}
            />
          </button>
          {permissions.canAddSubAccount ? (
            <button type="button" className="emg-btn emg-btn-primary shrink-0" onClick={() => setAddOpen(true)}>
              <Plus size={16} aria-hidden="true" />
              {isEn ? "Add sub-account" : "إضافة حساب فرعي"}
            </button>
          ) : null}
        </div>

        <div className="accordion-body" data-open={coaOpen}>
          <div className="accordion-inner">
        <div className="emg-card-pad border-t border-[var(--emg-border)]">
          {/* Count strip */}
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-2.5 py-2 text-center">
              <p className="num-tabular text-lg font-bold leading-tight text-[var(--emg-ink)]" dir="ltr">
                {BASELINE_ACCOUNTS.length}
              </p>
              <p className="text-[10px] font-semibold text-[var(--emg-muted)]">
                {isEn ? "Baseline accounts" : "حسابات أساسية"}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-2.5 py-2 text-center">
              <p className="num-tabular text-lg font-bold leading-tight text-[var(--emg-ink)]" dir="ltr">
                {state.customAccounts.length}
              </p>
              <p className="text-[10px] font-semibold text-[var(--emg-muted)]">
                {isEn ? "Custom sub-accounts" : "حسابات فرعية مخصصة"}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-2.5 py-2 text-center">
              <p className="num-tabular text-lg font-bold leading-tight text-[var(--emg-ink)]" dir="ltr">
                {RESERVED_EXPANSION_ACCOUNTS.length}
              </p>
              <p className="text-[10px] font-semibold text-[var(--emg-muted)]">
                {isEn ? "Reserved for later" : "محجوزة للمراحل القادمة"}
              </p>
            </div>
          </div>

          {/* Search */}
          <div className="mt-3">
            <label className="emg-label" htmlFor="coa-search">
              {isEn ? "Search code, Arabic / English name, or synonym" : "ابحث بالكود أو الاسم أو المرادف"}
            </label>
            <div className="relative">
              <Search
                size={17}
                aria-hidden="true"
                className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--emg-muted)]"
              />
              <input
                id="coa-search"
                className="emg-input pe-11"
                value={queryInput}
                onChange={(event) => setQueryInput(event.target.value)}
                placeholder={isEn ? "e.g. 1010, cash, الصندوق" : "مثال: 1010 أو صندوق أو Cash"}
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
                  <X size={16} aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>

          {/* Filters */}
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button
              type="button"
              className="emg-chip"
              data-active={filterMode === "all"}
              onClick={() => setFilterMode("all")}
            >
              {isEn ? "All" : "الكل"}
            </button>
            {([1, 2, 3, 4, 5] as const).map((category) => (
              <button
                key={category}
                type="button"
                className="emg-chip"
                data-active={filterMode === "category" && filterCategory === category}
                onClick={() => {
                  setFilterCategory(category);
                  setFilterMode("category");
                }}
              >
                <span className="num-tabular" dir="ltr">
                  {category}
                </span>
                · {isEn ? CATEGORY_META[category].labelEn : CATEGORY_META[category].labelAr}
              </button>
            ))}
            <button
              type="button"
              className="emg-chip"
              data-active={filterMode === "contra"}
              onClick={() => setFilterMode("contra")}
            >
              {isEn ? "Contra only" : "حسابات عكسية فقط"}
            </button>
          </div>
        </div>

        {/* Account list */}
        <div className="divide-y divide-[var(--emg-border)]">
          {isFiltering ? (
            filteredAccounts.length === 0 ? (
              <div className="p-5 text-center">
                <CircleSlash size={26} aria-hidden="true" className="mx-auto text-[var(--emg-muted)]" />
                <p className="mt-2 text-sm font-bold text-[var(--emg-ink)]">
                  {isEn ? "No accounts match" : "مفيش حسابات مطابقة"}
                </p>
                <p className="mt-1 text-xs text-[var(--emg-muted)]">
                  {isEn ? "Try a different search or filter." : "جرّب بحث أو فلترة تانية."}
                </p>
                <button type="button" className="emg-btn emg-btn-secondary mt-3" onClick={clearFilters}>
                  {isEn ? "Clear search & filters" : "مسح البحث والفلترة"}
                </button>
              </div>
            ) : (
              <>
                <div className="emg-banner-info m-3">
                  {isEn
                    ? "Flat results while searching / filtering — hierarchy is hidden."
                    : "نتائج مسطحة أثناء البحث/الفلترة — الشجرة مخفية."}
                </div>
                {filteredAccounts.map((account) => (
                  <AccountRow key={account.code} account={account} depth={0} isEn={isEn} onOpen={openAccount} />
                ))}
              </>
            )
          ) : (
            roots.map((account) => renderAccountTree(account, 0))
          )}
        </div>

        {inactiveCustom.length > 0 ? (
          <div className="border-t border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
            <p className="text-[11px] font-bold text-[var(--emg-muted)]">
              {isEn ? `Custom accounts switched off (${inactiveCustom.length})` : `حسابات مخصصة متوقفة (${inactiveCustom.length})`}
            </p>
            <div className="mt-2 space-y-1.5">
              {inactiveCustom.map((account) => (
                <button
                  key={account.code}
                  type="button"
                  onClick={() => openAccount(account.code)}
                  className="flex w-full items-center justify-between gap-2 rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] px-2.5 py-2 text-start"
                >
                  <span className="min-w-0">
                    <span className="num-tabular text-xs font-bold text-[var(--emg-ink)]" dir="ltr">
                      {account.code}
                    </span>
                    <span className="ms-2 text-xs text-[var(--emg-muted)]">{account.nameAr}</span>
                  </span>
                  <span className="emg-badge shrink-0">{isEn ? "Inactive" : "متوقف"}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-4 py-2.5">
          <p className="text-[10px] text-[var(--emg-muted)]">
            {isEn
              ? "Baseline codes, categories and normal balances are locked and can never be edited or deleted."
              : "أكواد وفئات وطبيعة أرصدة الحسابات الأساسية مقفولة ولا تُعدَّل ولا تُحذف."}
          </p>
          <span className="emg-badge">
            {isEn ? "Active list" : "القائمة النشطة"}{" "}
            <span className="num-tabular" dir="ltr">
              {activeAccounts.length}
            </span>
          </span>
        </div>
          </div>
        </div>
      </section>

      {/* ---------------- Reserved codes ---------------- */}
      <section className="emg-card overflow-hidden">
        <button
          type="button"
          className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-start"
          onClick={() => setReservedOpen((open) => !open)}
          aria-expanded={reservedOpen}
        >
          <span className="flex items-center gap-2">
            <ShieldCheck size={17} aria-hidden="true" className="text-[var(--emg-warning)]" />
            <span>
              <span className="block text-sm font-bold text-[var(--emg-ink)]">
                {isEn
                  ? "Codes reserved for the simulator (6 accounts)"
                  : "أكواد محجوزة لمهام المحاكي (6 حسابات)"}
              </span>
              <span className="block text-[11px] font-normal text-[var(--emg-muted)]">
                {isEn
                  ? "Collapsed — the active baseline stays strictly 19."
                  : "مطوية — القائمة الأساسية النشطة تفضل 19 بس."}
              </span>
            </span>
          </span>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={cn("shrink-0 transition-transform", reservedOpen ? "rotate-180" : "rotate-0")}
          />
        </button>
        <div className="accordion-body" data-open={reservedOpen}>
          <div className="accordion-inner">
            <div className="border-t border-[var(--emg-border)] p-3">
              <div className="space-y-1.5">
                {RESERVED_EXPANSION_ACCOUNTS.map((account) => (
                  <div
                    key={account.code}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-2.5 py-2"
                  >
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-1.5">
                        <span className="num-tabular text-xs font-bold text-[var(--emg-ink)]" dir="ltr">
                          {account.code}
                        </span>
                        <span className="text-xs font-semibold text-[var(--emg-ink)]">{account.nameAr}</span>
                      </p>
                      <p className="text-[10px] text-[var(--emg-muted)]" dir="ltr">
                        {account.nameEn}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                      <span
                        className={cn(
                          "emg-badge",
                          account.normalBalance === "debit" ? "emg-badge-dr" : "emg-badge-cr",
                        )}
                      >
                        {account.normalBalance === "debit" ? (
                          <ArrowDownLeft size={11} aria-hidden="true" />
                        ) : (
                          <ArrowUpRight size={11} aria-hidden="true" />
                        )}
                        {account.normalBalance === "debit"
                          ? isEn
                            ? "Dr"
                            : "مدين · Dr"
                          : isEn
                            ? "Cr"
                            : "دائن · Cr"}
                      </span>
                      {account.isContra ? (
                        <span className="emg-badge emg-badge-contra">
                          {isEn ? "Contra" : "حساب عكسي"}
                        </span>
                      ) : null}
                      <span className="emg-badge emg-badge-contra">
                        {account.trainingTaxOnly && state.taxConfig.enabled
                          ? isEn
                            ? "Tax ON"
                            : "الضريبة مفعّلة"
                          : isEn
                            ? "Reserved"
                            : "محجوز"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[10px] leading-relaxed text-[var(--emg-muted)]">
                {isEn
                  ? "Read-only. These codes are reserved for simulator tasks and are not part of the active 19 baseline accounts. 2031 (Training Input VAT) becomes available only when Training Tax is ON."
                  : "للقراءة فقط. الأكواد دي محجوزة لمهام المحاكي ومش ضمن الـ 19 حساب أساسي النشطين. حساب 2031 (ضريبة مدخلات تدريبية) بيتفَعَّل بس لما مفتاح الضريبة التدريبية يكون شغال."}
              </p>
            </div>
          </div>
        </div>
      </section>
        </>
      ) : workspaceSection === "journal" ? (
        <JournalLabView api={api} />
      ) : workspaceSection === "ledger" ? (
        <div className="space-y-3">
          {/* Financial statements — inside the ledger tab only */}
          <button
            type="button"
            onClick={() => {
              setLedgerLaunchView("financial");
              window.setTimeout(() => {
                ledgerContentRef.current?.scrollIntoView({
                  behavior: state.reducedMotion ? "auto" : "smooth",
                  block: "start",
                });
              }, 60);
            }}
            className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-[#047857]/35 bg-[#047857] p-4 text-start text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.99]"
          >
            <span className="pointer-events-none flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white" aria-hidden="true">
              <BookOpen size={20} />
            </span>
            <span className="pointer-events-none min-w-0 flex-1">
              <span className="block text-sm font-bold sm:text-base">
                {isEn ? "Financial Statements" : "القوائم المالية"}
              </span>
              <span className="mt-0.5 block text-xs leading-relaxed text-white/85">
                {isEn
                  ? "Income statement, financial position, and cash flows from your posted entries."
                  : "قائمة الدخل والمركز المالي والتدفقات النقدية من قيودك المرحّلة مباشرة."}
              </span>
            </span>
            <span className="pointer-events-none shrink-0 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold">
              {isEn ? "Show statements" : "عرض القوائم"}
            </span>
          </button>
          <div ref={ledgerContentRef} className="scroll-mt-24">
            <LedgersAndTrialBalanceTab
              key={`${ledgerLaunchView}-${ledgerAccountCode ?? "default"}`}
              api={api}
              initialAccountCode={ledgerAccountCode ?? undefined}
              initialSubView={ledgerLaunchView}
              onGoToJournal={() => setWorkspaceSection("journal")}
              onOpenSimulatorLedger={openSimulatorLedger}
              trialIntro={(
                <>
                  {/* Compact comparison: trial balance by totals vs by balances */}
                  <section className="emg-card emg-card-pad space-y-2">
                    <h3 className="text-sm font-bold text-[var(--emg-ink)]">
                      {isEn ? "Trial balance by totals vs by balances" : "ميزان المراجعة بالمجاميع مقابل بالأرصدة"}
                    </h3>
                    <div className="overflow-x-auto rounded-xl border border-[var(--emg-border)]">
                      <table className="w-full min-w-[480px] border-collapse text-start text-[11px]">
                        <thead>
                          <tr className="bg-[#047857] text-white">
                            <th className="whitespace-nowrap px-3 py-2 text-start font-bold">{isEn ? "Point" : "وجه المقارنة"}</th>
                            <th className="whitespace-nowrap px-3 py-2 text-start font-bold">{isEn ? "By totals" : "بالمجاميع"}</th>
                            <th className="whitespace-nowrap px-3 py-2 text-start font-bold">{isEn ? "By balances" : "بالأرصدة"}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--emg-border)]">
                          <tr>
                            <td className="whitespace-nowrap px-3 py-2 font-bold text-[var(--emg-ink)]">{isEn ? "Shows" : "بيعرض إيه"}</td>
                            <td className="px-3 py-2 leading-relaxed text-[var(--emg-muted)]">{isEn ? "Total debits and credits posted to each account during the period." : "مجموع مدين ودائن كل حساب خلال الفترة كما رُحّلا فعلًا."}</td>
                            <td className="px-3 py-2 leading-relaxed text-[var(--emg-muted)]">{isEn ? "Only the net balance of each account (debit or credit)." : "صافي رصيد كل حساب فقط في جهة واحدة (مدين أو دائن)."}</td>
                          </tr>
                          <tr>
                            <td className="whitespace-nowrap px-3 py-2 font-bold text-[var(--emg-ink)]">{isEn ? "Best for" : "بنستخدمه إمتى"}</td>
                            <td className="px-3 py-2 leading-relaxed text-[var(--emg-muted)]">{isEn ? "Tracing posting volume and hunting a missing or doubled entry." : "تتبّع حجم الترحيل واصطياد قيد ناقص أو مكرر."}</td>
                            <td className="px-3 py-2 leading-relaxed text-[var(--emg-muted)]">{isEn ? "The compact pre-closing view that feeds the financial statements." : "الصورة المختصرة قبل الإقفال ومنها تُبنى القوائم المالية."}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <p className="text-[11px] leading-relaxed text-[var(--emg-muted)]">
                      {isEn
                        ? "Both must balance: total debits equal total credits. A balanced trial balance does not prove there are no errors."
                        : "الاتنين لازم يتساوى فيهم المدين والدائن، وتساوي الميزان لا يعني خلو الدفاتر من كل الأخطاء."}
                    </p>
                  </section>

                  {/* Quick Egyptian-market examples: VAT, withholding, payroll insurance */}
                  <section className="emg-card emg-card-pad space-y-1.5">
                    <h3 className="text-sm font-bold text-[var(--emg-ink)]">
                      {isEn ? "Quick Egyptian-market examples (EGP)" : "أمثلة سريعة من السوق المصري (بالجنيه)"}
                    </h3>
                    <ul className="space-y-1.5 text-[11px] leading-relaxed text-[var(--emg-ink)]">
                      <li className="border-b border-[#EAE8E1] pb-1.5">
                        <span className="font-bold text-[var(--emg-brand)]">{isEn ? "VAT 14%: " : "ضريبة القيمة المضافة 14%: "}</span>
                        {isEn
                          ? "A sale of EGP 10,000.00 net carries EGP 1,400.00 VAT, invoiced at EGP 11,400.00, and the tax is not revenue."
                          : "بيع صافي 10,000.00 جنيه ضريبته 1,400.00 والفاتورة بـ 11,400.00 جنيه، والضريبة مش إيراد للشركة."}
                      </li>
                      <li className="border-b border-[#EAE8E1] pb-1.5">
                        <span className="font-bold text-[var(--emg-brand)]">{isEn ? "Withholding tax: " : "ضريبة الخصم والإضافة: "}</span>
                        {isEn
                          ? "A legally set percentage is withheld from supplier payments under the tax account and remitted to the Tax Authority with the periodic return."
                          : "عند سداد فواتير خاضعة، تُخصم نسبة مقررة قانونًا من قيمة الفاتورة تحت حساب الضريبة وتُورّد لمصلحة الضرائب مع الإقرار الدوري."}
                      </li>
                      <li>
                        <span className="font-bold text-[var(--emg-brand)]">{isEn ? "Payroll insurance: " : "تأمينات الرواتب: "}</span>
                        {isEn
                          ? "Monthly payroll deducts the employee share and adds the employer share as a company cost; both are remitted to Social Insurance on schedule."
                          : "المرتب الشهري بيخصم حصة الموظف التأمينية ويحمّل حصة صاحب العمل كمصروف على الشركة، والاتنين بيتورّدوا للتأمينات الاجتماعية في مواعيدهم."}
                      </li>
                    </ul>
                  </section>
                </>
              )}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Live impact sandbox — inside the simulator tab only */}
          <button
            type="button"
            onClick={() => setImpactOpen(true)}
            className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-[var(--emg-border)] bg-white p-3.5 text-start transition hover:border-[#047857]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.99]"
          >
            <span className="pointer-events-none flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--emg-surface-alt)] text-[var(--emg-brand)]" aria-hidden="true">
              <Sparkles size={18} />
            </span>
            <span className="pointer-events-none min-w-0 flex-1">
              <span className="block text-sm font-bold text-[var(--emg-ink)]">
                {isEn ? "Live impact sandbox" : "محوّل الأثر اللحظي"}
              </span>
              <span className="mt-0.5 block text-xs leading-relaxed text-[var(--emg-muted)]">
                {isEn
                  ? "Try 22 real EMG Trading situations across all 7 tracks and see each entry's impact on statements and cash."
                  : "جرّب 22 موقفًا حقيقيًا في EMG Trading عبر المسارات السبعة وشوف أثر كل قيد على القوائم والكاش."}
              </span>
              <span data-testid="impact-tax-status" data-enabled={state.taxConfig.enabled} data-rate={state.taxConfig.defaultRatePercent} className={cn("emg-badge mt-2", state.taxConfig.enabled ? "emg-badge-success" : "emg-badge-contra")}>
                {isEn ? "Training tax: " : "الضريبة التدريبية: "}<TrainingTaxStatus taxConfig={state.taxConfig} isEn={isEn} />
              </span>
            </span>
          </button>
          <CompanySimulator
            api={api}
            onGoToJournal={() => setWorkspaceSection("journal")}
            openLedgerRequest={simLedgerRequest}
            onLedgerRequestHandled={() => setSimLedgerRequest(false)}
            onOpenLabLedger={openLabLedgerStatements}
          />
        </div>
      )}

      {/* ---------------- Account detail drawer ---------------- */}
      <Drawer
        open={selectedAccount !== null}
        onClose={() => setSelectedCode(null)}
        title={selectedAccount ? `${selectedAccount.code} · ${isEn ? selectedAccount.nameEn : selectedAccount.nameAr}` : ""}
        subtitle={selectedAccount ? (isEn ? selectedAccount.nameAr : selectedAccount.nameEn) : undefined}
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              className="emg-btn emg-btn-secondary"
              onClick={() => {
                if (!selectedAccount) return;
                setLedgerLaunchView("general");
                setLedgerAccountCode(selectedAccount.code);
                setWorkspaceSection("ledger");
                setSelectedCode(null);
              }}
            >
              <BookOpen size={15} aria-hidden="true" />
              {isEn ? "View general ledger for this account" : "عرض دفتر الأستاذ لهذا الحساب"}
            </button>
            <button type="button" className="emg-btn emg-btn-secondary" onClick={() => setSelectedCode(null)}>
              {isEn ? "Close" : "إغلاق"}
            </button>
          </div>
        }
      >
        {selectedAccount ? (
          <AccountDetail
            account={selectedAccount}
            isEn={isEn}
            role={state.demoRole}
            canToggle={permissions.canToggleCustomAccount && !selectedAccount.isSystemBaseline}
            onToggle={(nextActive) => {
              const updated = state.customAccounts.map((account) =>
                account.code === selectedAccount.code ? { ...account, active: nextActive } : account,
              );
              patchState({ customAccounts: updated });
              addAudit({
                actionType: "account_toggled",
                summaryAr: nextActive ? "تم تفعيل حساب مخصص" : "تم إيقاف حساب مخصص",
                beforeValue: String(selectedAccount.active),
                afterValue: String(nextActive),
              });
              showToast(
                nextActive
                  ? isEn
                    ? "Custom account activated"
                    : "تم تفعيل الحساب المخصص"
                  : isEn
                    ? "Custom account deactivated"
                    : "تم إيقاف الحساب المخصص",
                "success",
              );
            }}
          />
        ) : null}
      </Drawer>

      {/* ---------------- Add sub-account drawer ---------------- */}
      <AddAccountDrawer
        open={addOpen}
        onClose={() => setAddOpen(false)}
        api={api}
        parentAccounts={activeAccounts}
        reservedCodes={new Set([
          ...BASELINE_ACCOUNTS.map((account) => account.code),
          ...RESERVED_EXPANSION_ACCOUNTS.map((account) => account.code),
          ...state.customAccounts.map((account) => account.code),
        ])}
      />
      {/* ---------------- Training company card (end of the lab, collapsed) ---------------- */}
      <section className="overflow-hidden rounded-2xl border border-[var(--emg-border)] bg-[var(--emg-surface)]">
        <div className="h-1.5 w-full" style={{ background: "linear-gradient(90deg,#047857,#10B981,#D6AD73)" }} />
        <button
          type="button"
          onClick={() => {
            const next = !companyOpen;
            setCompanyOpen(next);
            try {
              window.localStorage.setItem("zerosum_company_open_v1", next ? "1" : "0");
            } catch {
              // Storage unavailable — collapse still works for this session.
            }
          }}
          aria-expanded={companyOpen}
          className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-start transition hover:bg-[var(--emg-surface-alt)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
        >
          <span className="flex min-w-0 items-center gap-3">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--emg-brand)] text-white"
              aria-hidden="true"
            >
              <Building2 size={22} />
            </span>
            <span className="min-w-0">
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-base font-bold text-[var(--emg-ink)]">
                  {isEn ? "Training company data — EMG Trading" : "بيانات شركة التدريب EMG Trading"}
                </span>
                <span className="emg-badge emg-badge-gold">
                  {isEn ? "Demo company" : "شركة تجريبية"}
                </span>
              </span>
              <span className="mt-0.5 block text-[11px] font-semibold text-[var(--emg-muted)]">
                {isEn ? "Show / hide details" : "عرض / إخفاء التفاصيل"}
              </span>
            </span>
          </span>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={cn("shrink-0 text-[var(--emg-muted)] transition-transform", companyOpen ? "rotate-180" : "rotate-0")}
          />
        </button>
        <div className="accordion-body" data-open={companyOpen}>
          <div className="accordion-inner">
            <div className="emg-card-pad border-t border-[var(--emg-border)]">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-lg font-bold text-[var(--emg-ink)]">{COMPANY_CONFIG.name}</h1>
                    <span className="num-tabular rounded-full border border-[var(--emg-border)] px-2 py-0.5 text-[10px] font-bold text-[var(--emg-muted)]" dir="ltr">
                      <CodeText code={COMPANY_CONFIG.baseCurrency} />
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] font-semibold text-[var(--emg-muted)]" dir="ltr">
                    {COMPANY_CONFIG.subtitle}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--emg-ink)]">
                    {isEn ? COMPANY_CONFIG.activityEn : COMPANY_CONFIG.activityAr}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span className="emg-badge">
                      {isEn ? COMPANY_CONFIG.countryEn : COMPANY_CONFIG.countryAr}
                    </span>
                    <span className="emg-badge">
                      <Layers size={11} aria-hidden="true" />
                      {isEn ? "Perpetual inventory" : "الجرد المستمر"}
                    </span>
                    <span className="emg-badge">
                      {isEn ? "Capital" : "رأس المال"}: <Money minor={COMPANY_CONFIG.initialCapitalMinor} />
                    </span>
                    <span
                      className={cn(
                        "emg-badge num-tabular",
                        state.taxConfig.enabled ? "emg-badge-success" : "emg-badge-contra",
                      )}
                    >
                      {state.taxConfig.enabled ? "✓" : "⚠"}
                      {isEn
                        ? `Training tax: ${state.taxConfig.enabled ? "ON" : "OFF"}${state.taxConfig.enabled ? ` · ${formatPercent(state.taxConfig.defaultRatePercent)}` : ""}`
                        : `الضريبة التدريبية: ${state.taxConfig.enabled ? `مفعّلة · ${formatPercent(state.taxConfig.defaultRatePercent)}` : "مطفأة"}`}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ImpactSandbox
        api={api}
        open={impactOpen}
        onClose={() => setImpactOpen(false)}
      />
    </div>
  );
}


/* --------------------------------------------------------------------------
   Account row
   -------------------------------------------------------------------------- */

function AccountRow({
  account,
  depth,
  isEn,
  onOpen,
}: {
  account: Account;
  depth: number;
  isEn: boolean;
  onOpen: (code: string) => void;
}) {
  const isDebit = account.normalBalance === "debit";
  return (
    <button
      type="button"
      onClick={() => onOpen(account.code)}
      className="flex w-full flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-start transition-colors hover:bg-[var(--emg-surface-alt)] sm:px-4"
      style={{ paddingInlineStart: `${12 + depth * 18}px` }}
    >
      <span className="flex min-w-0 items-center gap-2">
        {depth > 0 ? (
          <span className="text-[var(--emg-muted)]" aria-hidden="true">
            ↳
          </span>
        ) : null}
        <span className="num-tabular flex h-7 min-w-12 items-center justify-center rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-1.5 text-[11px] font-bold text-[var(--emg-ink)]" dir="ltr">
          {account.code}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-[var(--emg-ink)]">
            {isEn ? account.nameEn : account.nameAr}
          </span>
          <span className="block truncate text-[10px] text-[var(--emg-muted)]" dir="ltr">
            {isEn ? account.nameAr : account.nameEn}
          </span>
        </span>
      </span>
      <span className="flex flex-wrap items-center gap-1">
        <span className={cn("emg-badge", isDebit ? "emg-badge-dr" : "emg-badge-cr")}>
          {isDebit ? (
            <ArrowDownLeft size={11} aria-hidden="true" />
          ) : (
            <ArrowUpRight size={11} aria-hidden="true" />
          )}
          {isDebit ? (isEn ? "Debit · Dr" : "مدين · Dr") : isEn ? "Credit · Cr" : "دائن · Cr"}
        </span>
        {account.isContra ? (
          <span className="emg-badge emg-badge-contra">{isEn ? "Contra" : "حساب عكسي"}</span>
        ) : null}
        {!account.isSystemBaseline ? (
          <span className="emg-badge">{isEn ? "Custom" : "مخصص"}</span>
        ) : null}
      </span>
    </button>
  );
}

/* --------------------------------------------------------------------------
   Account detail drawer body
   -------------------------------------------------------------------------- */

function AccountDetail({
  account,
  isEn,
  role,
  canToggle,
  onToggle,
}: {
  account: Account;
  isEn: boolean;
  role: "OWNER" | "ADMIN" | "INSTRUCTOR" | "STUDENT" | "REVIEWER";
  canToggle: boolean;
  onToggle: (nextActive: boolean) => void;
}) {
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    setConfirming(false);
  }, [account.code]);

  const normalLabel = account.normalBalance === "debit" ? (isEn ? "Debit · Dr" : "مدين · Dr") : (isEn ? "Credit · Cr" : "دائن · Cr");
  const oppositeLabel = account.normalBalance === "debit" ? (isEn ? "Credit · Cr" : "دائن · Cr") : (isEn ? "Debit · Dr" : "مدين · Dr");
  const isBalanceSheet = account.statementGroup.startsWith("balance_sheet");
  const statementLabel = isBalanceSheet
    ? isEn
      ? "Statement of Financial Position"
      : "قائمة المركز المالي"
    : isEn
      ? "Income Statement"
      : "قائمة الدخل";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className={cn("emg-badge", account.normalBalance === "debit" ? "emg-badge-dr" : "emg-badge-cr")}>
          {account.normalBalance === "debit" ? (
            <ArrowDownLeft size={11} aria-hidden="true" />
          ) : (
            <ArrowUpRight size={11} aria-hidden="true" />
          )}
          {normalLabel}
        </span>
        {account.isContra ? (
          <span className="emg-badge emg-badge-contra">{isEn ? "Contra account" : "حساب عكسي"}</span>
        ) : null}
        {!account.isSystemBaseline ? (
          <span className="emg-badge">{isEn ? "Custom" : "مخصص"}</span>
        ) : null}
        <span className="emg-badge">
          <span className="num-tabular" dir="ltr">
            {account.category}
          </span>
          · {isEn ? CATEGORY_META[account.category].labelEn : CATEGORY_META[account.category].labelAr}
        </span>
      </div>

      <div>
        <p className="emg-label">{isEn ? "Description (AR)" : "الوصف"}</p>
        <p className="text-sm leading-relaxed text-[var(--emg-ink)]">{account.descriptionAr}</p>
        {isEn ? null : (
          <p className="mt-1 text-xs leading-relaxed text-[var(--emg-muted)]" dir="ltr">
            {account.descriptionEn}
          </p>
        )}
      </div>

      {account.synonymsAr.length > 0 ? (
        <div>
          <p className="emg-label">{isEn ? "Market synonyms" : "مرادفات السوق"}</p>
          <div className="flex flex-wrap gap-1.5">
            {account.synonymsAr.map((synonym) => (
              <span key={synonym} className="emg-badge">
                {synonym}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
        <p className="text-[11px] font-bold text-[var(--emg-ink)]">{isEn ? "Anatomy box" : "تشريح الحساب"}</p>
        <dl className="mt-2 grid gap-2 text-xs sm:grid-cols-3">
          <div className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] p-2">
            <dt className="text-[10px] font-semibold text-[var(--emg-muted)]">{isEn ? "Increases by" : "تزيد بـ"}</dt>
            <dd className="mt-0.5 font-bold text-[var(--emg-ink)]">{normalLabel}</dd>
          </div>
          <div className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] p-2">
            <dt className="text-[10px] font-semibold text-[var(--emg-muted)]">{isEn ? "Decreases by" : "تنقص بـ"}</dt>
            <dd className="mt-0.5 font-bold text-[var(--emg-ink)]">{oppositeLabel}</dd>
          </div>
          <div className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] p-2">
            <dt className="text-[10px] font-semibold text-[var(--emg-muted)]">{isEn ? "Appears in" : "تظهر في"}</dt>
            <dd className="mt-0.5 font-bold text-[var(--emg-ink)]">{statementLabel}</dd>
            <dd className="text-[10px] text-[var(--emg-muted)]">{isEn ? STATEMENT_LABELS[account.statementGroup].en : STATEMENT_LABELS[account.statementGroup].ar}</dd>
          </div>
        </dl>
        <p className="mt-2 text-[10px] text-[var(--emg-muted)]">
          {isEn
            ? `Parent account: ${account.parentCode ?? "—"} · ${isEn ? "Statement group" : "مجموعة البيان"}: ${STATEMENT_LABELS[account.statementGroup].ar}`
            : `حساب الأب: ${account.parentCode ?? "—"} · ${STATEMENT_LABELS[account.statementGroup].ar}`}
        </p>
      </div>

      <div className="rounded-xl border border-[var(--emg-border)] p-3">
        {account.isSystemBaseline ? (
          <p className="flex items-start gap-2 text-xs leading-relaxed text-[var(--emg-muted)]">
            <ShieldCheck size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--emg-success)]" />
            {isEn
              ? "This is a baseline account. Its code, category, normal balance and contra flag are locked, and it stays permanently active."
              : "دي حساب أساسي. الكود والفئة وطبيعة الرصيد وحالة الحساب العكسي مقفولة، والحساب دايمًا نشط."}
          </p>
        ) : canToggle ? (
          confirming ? (
            <div className="rounded-lg border border-[var(--emg-danger)] bg-[#FDECEC] p-2.5">
              <p className="text-xs font-bold text-[var(--emg-danger-text)]">
                {isEn
                  ? `Confirm ${account.active ? "deactivating" : "activating"} ${account.code}?`
                  : `متأكد أنك عايز ${account.active ? "توقف" : "تفعّل"} الحساب ${account.code}؟`}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="emg-btn emg-btn-danger min-h-11 px-3 text-xs"
                  onClick={() => {
                    onToggle(!account.active);
                    setConfirming(false);
                  }}
                >
                  {isEn ? "Confirm" : "تأكيد"}
                </button>
                <button
                  type="button"
                  className="emg-btn emg-btn-secondary min-h-11 px-3 text-xs"
                  onClick={() => setConfirming(false)}
                >
                  {isEn ? "Cancel" : "إلغاء"}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-[var(--emg-muted)]">
                {account.active
                  ? isEn
                    ? "This custom account is active."
                    : "الحساب المخصص ده نشط."
                  : isEn
                    ? "This custom account is switched off."
                    : "الحساب المخصص ده متوقف."}
              </p>
              <button
                type="button"
                className="emg-btn emg-btn-secondary"
                onClick={() => setConfirming(true)}
              >
                {account.active
                  ? isEn
                    ? "Deactivate"
                    : "إيقاف الحساب"
                  : isEn
                    ? "Activate"
                    : "تفعيل الحساب"}
              </button>
            </div>
          )
        ) : (
          <p className="text-xs leading-relaxed text-[var(--emg-muted)]">
            {isEn
              ? `Preview role (${role}) is read-only for this account — switch to OWNER or ADMIN from My Profile to activate/deactivate custom accounts.`
              : `معاينة الدور الحالي (${role}) للعرض فقط — بدّل إلى OWNER أو ADMIN من تبويب ملفي عشان تفعّل أو توقف الحسابات المخصصة.`}
          </p>
        )}
      </div>

      {!canToggle && !account.isSystemBaseline ? (
        <p className="emg-banner-info">
          {isEn
            ? `Demo role: ${role}. ${ROLE_LABELS[role].en}`
            : `الدور التجريبي: ${role} · ${ROLE_LABELS[role].ar}`}
        </p>
      ) : null}
    </div>
  );
}

/* --------------------------------------------------------------------------
   Add sub-account drawer
   -------------------------------------------------------------------------- */

function AddAccountDrawer({
  open,
  onClose,
  api,
  parentAccounts,
  reservedCodes,
}: {
  open: boolean;
  onClose: () => void;
  api: TabProps["api"];
  parentAccounts: Account[];
  reservedCodes: Set<string>;
}) {
  const { state, isEn, patchState, addAudit, showToast } = api;
  const [draft, setDraft] = useState<AccountDraft>(EMPTY_DRAFT);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) {
      setDraft(EMPTY_DRAFT);
      setSubmitted(false);
    }
  }, [open]);

  const errors = useMemo(() => {
    const next: Record<string, string> = {};
    const code = draft.code.trim();
    if (!/^\d{4,6}$/.test(code)) {
      next.code = isEn
        ? "Code must be 4–6 numeric digits."
        : "الكود لازم يكون أرقام من 4 لـ 6 خانات.";
    } else if (reservedCodes.has(code)) {
      next.code = isEn ? "This code is already used." : "الكود ده مستخدم بالفعل.";
    }
    if (!draft.nameAr.trim()) {
      next.nameAr = isEn ? "Arabic account name is required." : "اسم الحساب بالعربي مطلوب.";
    }
    if (!draft.nameEn.trim()) {
      next.nameEn = isEn ? "English account name is required." : "اسم الحساب بالإنجليزي مطلوب.";
    }
    const parent = parentAccounts.find((account) => account.code === draft.parentCode);
    if (!parent) {
      next.parentCode = isEn ? "Select an existing active parent account." : "اختار حساب أب موجود ونشط.";
    } else if (/^\d{4,6}$/.test(code) && Number(code[0]) !== parent.category) {
      next.parentCode = isEn
        ? `The code must start with ${parent.category} to match the parent category.`
        : `الكود لازم يبدأ بـ ${parent.category} عشان يطابق فئة حساب الأب.`;
    }
    return next;
  }, [draft, isEn, parentAccounts, reservedCodes]);

  const hasErrors = Object.keys(errors).length > 0;

  const submit = () => {
    setSubmitted(true);
    if (hasErrors) return;
    const parent = parentAccounts.find((account) => account.code === draft.parentCode);
    if (!parent) return;
    const code = draft.code.trim();
    const account: Account = {
      code,
      nameAr: draft.nameAr.trim(),
      nameEn: draft.nameEn.trim(),
      category: parent.category,
      normalBalance: draft.normalBalance,
      isContra: draft.isContra,
      parentCode: parent.code,
      active: true,
      isSystemBaseline: false,
      isReservedExpansion: false,
      trainingTaxOnly: false,
      synonymsAr: [],
      descriptionAr:
        draft.descriptionAr.trim() ||
        `${draft.nameAr.trim()} — حساب فرعي مخصص تحت ${parent.nameAr} (${parent.code}).`,
      descriptionEn:
        `${draft.nameEn.trim()} — custom sub-account under ${parent.nameEn} (${parent.code}).`,
      statementGroup: parent.statementGroup,
    };
    patchState({ customAccounts: [...state.customAccounts, account] });
    addAudit({
      actionType: "account_created",
      summaryAr: `تم إنشاء حساب فرعي مخصص ${code} — ${account.nameAr}`,
      beforeValue: "—",
      afterValue: `${code} · ${account.nameAr} · ${parent.code}`,
    });
    showToast(isEn ? `Sub-account ${code} created` : `تم إنشاء الحساب الفرعي ${code}`, "success");
    onClose();
  };

  const showError = (key: string) => submitted && errors[key];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={isEn ? "Add a custom sub-account" : "إضافة حساب فرعي مخصص"}
      subtitle={
        isEn
          ? "Codes must be unique and start with the parent category digit."
          : "الكود لازم يكون فريد ويبدأ برقم فئة حساب الأب."
      }
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className="emg-btn emg-btn-secondary" onClick={onClose}>
            {isEn ? "Cancel" : "إلغاء"}
          </button>
          <button type="button" className="emg-btn emg-btn-primary" onClick={submit}>
            <Plus size={16} aria-hidden="true" />
            {isEn ? "Create account" : "إنشاء الحساب"}
          </button>
        </div>
      }
    >
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="emg-label" htmlFor="new-code">
              {isEn ? "Account code" : "كود الحساب"}
            </label>
            <input
              id="new-code"
              className="emg-input num-tabular"
              dir="ltr"
              inputMode="numeric"
              value={draft.code}
              onChange={(event) =>
                setDraft((previous) => ({ ...previous, code: event.target.value.replace(/[^\d]/g, "").slice(0, 6) }))
              }
              aria-invalid={Boolean(showError("code"))}
              placeholder="1010"
            />
            {showError("code") ? <p className="emg-danger-text mt-1 text-[11px]">{errors.code}</p> : null}
          </div>
          <div>
            <label className="emg-label" htmlFor="new-parent">
              {isEn ? "Parent account" : "حساب الأب"}
            </label>
            <select
              id="new-parent"
              className="emg-select"
              value={draft.parentCode}
              onChange={(event) => {
                const parent = parentAccounts.find((account) => account.code === event.target.value);
                setDraft((previous) => ({
                  ...previous,
                  parentCode: event.target.value,
                  normalBalance: parent && (parent.category === 1 || parent.category === 5) ? "debit" : "credit",
                }));
              }}
              aria-invalid={Boolean(showError("parentCode"))}
            >
              <option value="">{isEn ? "Select parent…" : "اختار حساب الأب…"}</option>
              {parentAccounts.map((account) => (
                <option key={account.code} value={account.code}>
                  {`${account.code} — ${account.nameAr} (${account.category})`}
                </option>
              ))}
            </select>
            {showError("parentCode") ? (
              <p className="emg-danger-text mt-1 text-[11px]">{errors.parentCode}</p>
            ) : null}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="emg-label" htmlFor="new-name-ar">
              {isEn ? "Arabic name" : "الاسم بالعربي"}
            </label>
            <input
              id="new-name-ar"
              className="emg-input"
              value={draft.nameAr}
              onChange={(event) => setDraft((previous) => ({ ...previous, nameAr: event.target.value }))}
              aria-invalid={Boolean(showError("nameAr"))}
              placeholder={isEn ? "مثال: عهد نقدية" : "مثال: عهد نقدية"}
            />
            {showError("nameAr") ? <p className="emg-danger-text mt-1 text-[11px]">{errors.nameAr}</p> : null}
          </div>
          <div>
            <label className="emg-label" htmlFor="new-name-en">
              {isEn ? "English name" : "الاسم بالإنجليزي"}
            </label>
            <input
              id="new-name-en"
              className="emg-input"
              dir="ltr"
              value={draft.nameEn}
              onChange={(event) => setDraft((previous) => ({ ...previous, nameEn: event.target.value }))}
              aria-invalid={Boolean(showError("nameEn"))}
              placeholder="Petty Cash"
            />
            {showError("nameEn") ? <p className="emg-danger-text mt-1 text-[11px]">{errors.nameEn}</p> : null}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="emg-label" htmlFor="new-balance">
              {isEn ? "Normal balance" : "طبيعة الرصيد"}
            </label>
            <select
              id="new-balance"
              className="emg-select"
              value={draft.normalBalance}
              onChange={(event) =>
                setDraft((previous) => ({ ...previous, normalBalance: event.target.value as NormalBalance }))
              }
            >
              <option value="debit">{isEn ? "Debit · Dr" : "مدين · Dr"}</option>
              <option value="credit">{isEn ? "Credit · Cr" : "دائن · Cr"}</option>
            </select>
          </div>
          <label className="flex min-h-11 items-center gap-2 self-end rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-3 text-xs font-semibold text-[var(--emg-ink)]">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[var(--emg-brand)]"
              checked={draft.isContra}
              onChange={(event) => setDraft((previous) => ({ ...previous, isContra: event.target.checked }))}
            />
            {isEn ? "Contra (contra) account" : "حساب عكسي (Contra)"}
          </label>
        </div>

        <div>
          <label className="emg-label" htmlFor="new-description">
            {isEn ? "Description (optional)" : "الوصف (اختياري)"}
          </label>
          <textarea
            id="new-description"
            className="emg-textarea"
            value={draft.descriptionAr}
            onChange={(event) => setDraft((previous) => ({ ...previous, descriptionAr: event.target.value }))}
            placeholder={isEn ? "Short training description…" : "وصف تعليمي مختصر…"}
          />
        </div>

        {submitted && hasErrors ? (
          <p className="emg-danger-text rounded-xl border border-[var(--emg-danger)] bg-[#FDECEC] p-2.5 text-xs font-semibold">
            ⚠ {isEn ? "Please fix the highlighted fields." : "راجع الحقول المطلوبة فوق."}
          </p>
        ) : null}

        <p className="emg-banner-info">
          {isEn
            ? "The new account is stored locally in this browser only and appears immediately in the active list under its parent."
            : "الحساب الجديد بيتحفظ محليًا في المتصفح وبس ويظهر فورًا في القائمة النشطة تحت حسابه الأب."}
        </p>
      </div>
    </Drawer>
  );
}
