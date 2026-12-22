import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  Search,
  X,
} from "lucide-react";
import Drawer from "@/components/common/Drawer";
import { RESERVED_TAX_NOTE_AR } from "@/engine/accountingEngine";
import { normalizeDigits } from "@/utils/money";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";
import type { Account } from "@/types/domain";

/* ==========================================================================
   AccountPicker — fast debounced searchable account picker.
   Renders a real button and opens a clean Drawer (bottom sheet on mobile,
   slide-over on desktop) listing code, AR/EN names, synonyms, Dr/Cr,
   contra badge and the 2031 training-tax indicator.
   ========================================================================== */

interface AccountPickerProps {
  api: AppApi;
  accounts: Account[];
  value: string;
  onSelect: (code: string) => void;
  disabled?: boolean;
  label?: string;
}

export default function AccountPicker({
  api,
  accounts,
  value,
  onSelect,
  disabled = false,
  label,
}: AccountPickerProps) {
  const { isEn } = api;
  const [open, setOpen] = useState(false);
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(queryInput), 150);
    return () => window.clearTimeout(timer);
  }, [queryInput]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => searchRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [open]);

  const selectedAccount = accounts.find((account) => account.code === value) ?? null;

  const filtered = useMemo(() => {
    const normalized = normalizeDigits(query).trim().toLowerCase();
    return [...accounts]
      .filter((account) => {
        if (!normalized) return true;
        const haystack = [
          account.code,
          account.nameAr,
          account.nameEn,
          ...account.synonymsAr,
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(normalized);
      })
      .sort((a, b) => a.code.localeCompare(b.code));
  }, [accounts, query]);

  return (
    <>
      <button
        type="button"
        className="emg-btn emg-btn-secondary w-full justify-between text-start"
        onClick={() => setOpen(true)}
        disabled={disabled}
        aria-label={label ?? "اختر الحساب"}
      >
        <span className="min-w-0 flex-1">
          {selectedAccount ? (
            <>
              <span className="num-tabular block text-xs font-bold leading-tight" dir="ltr">
                {selectedAccount.code}
              </span>
              <span className="block truncate text-[11px] font-normal text-[var(--emg-muted)]">
                {isEn ? selectedAccount.nameEn : selectedAccount.nameAr}
              </span>
            </>
          ) : (
            <span className="text-[11px] font-normal text-[var(--emg-muted)]">
              {label ?? (isEn ? "Choose an account" : "اختر حساب")}
            </span>
          )}
        </span>
        <ChevronDown size={15} aria-hidden="true" className="shrink-0 text-[var(--emg-muted)]" />
      </button>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title={isEn ? "Choose an account" : "اختر الحساب"}
        subtitle={
          isEn
            ? "Search by code, Arabic / English name or synonym."
            : "ابحث بالكود أو الاسم العربي أو الإنجليزي أو المرادف."
        }
      >
        <div className="space-y-2">
          <div className="relative">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--emg-muted)]"
            />
            <input
              ref={searchRef}
              className="emg-input pe-10"
              value={queryInput}
              onChange={(event) => setQueryInput(event.target.value)}
              placeholder={isEn ? "Search account…" : "ابحث عن حساب…"}
              aria-label={isEn ? "Search accounts" : "بحث عن حساب"}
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

          <div className="space-y-1">
            {filtered.map((account) => {
              const isDebit = account.normalBalance === "debit";
              const isSelected = account.code === value;
              return (
                <button
                  key={account.code}
                  type="button"
                  onClick={() => {
                    onSelect(account.code);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-start gap-2 rounded-xl border px-2.5 py-2 text-start transition-colors",
                    isSelected
                      ? "border-[var(--emg-brand)] bg-[var(--emg-surface-alt)]"
                      : "border-[var(--emg-border)] bg-[var(--emg-surface)] hover:border-[var(--emg-secondary)]",
                  )}
                >
                  <span
                    className="num-tabular flex h-8 min-w-12 shrink-0 items-center justify-center rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-1.5 text-[11px] font-bold text-[var(--emg-ink)]"
                    dir="ltr"
                  >
                    {account.code}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold text-[var(--emg-ink)]">
                      {isEn ? account.nameEn : account.nameAr}
                    </span>
                    <span
                      className="block truncate text-[10px] text-[var(--emg-muted)]"
                      dir={isEn ? "rtl" : "ltr"}
                    >
                      {isEn ? account.nameAr : account.nameEn}
                    </span>
                    <span className="mt-1 flex flex-wrap gap-1">
                      <span
                        className={cn(
                          "emg-badge",
                          isDebit ? "emg-badge-dr" : "emg-badge-cr",
                        )}
                      >
                        {isDebit ? (
                          <ArrowDownLeft size={10} aria-hidden="true" />
                        ) : (
                          <ArrowUpRight size={10} aria-hidden="true" />
                        )}
                        {isDebit ? "Dr" : "Cr"}
                      </span>
                      {account.isContra ? (
                        <span className="emg-badge emg-badge-contra">Contra</span>
                      ) : null}
                      {account.trainingTaxOnly ? (
                        <span className="emg-badge emg-badge-contra">2031 · VAT</span>
                      ) : null}
                    </span>
                  </span>
                  {isSelected ? (
                    <Check
                      size={16}
                      aria-hidden="true"
                      className="mt-1 shrink-0 text-[var(--emg-success)]"
                    />
                  ) : null}
                </button>
              );
            })}
            {filtered.length === 0 ? (
              <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 text-center text-xs text-[var(--emg-muted)]">
                {isEn ? "No accounts match your search." : "لا توجد حسابات مطابقة."}
              </div>
            ) : null}
          </div>

          <p className="emg-banner-info">{RESERVED_TAX_NOTE_AR}</p>
        </div>
      </Drawer>
    </>
  );
}
