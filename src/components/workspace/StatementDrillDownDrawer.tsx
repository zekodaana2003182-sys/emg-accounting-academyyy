import { useMemo } from "react";
import { ArrowLeftRight, BookOpen, ChevronRight } from "lucide-react";
import Drawer from "@/components/common/Drawer";
import { Money } from "@/components/common/Amount";
import { BASELINE_ACCOUNTS, RESERVED_EXPANSION_ACCOUNTS } from "@/config/emgConfig";
import { formatMoneyMinor } from "@/utils/money";
import type { AppApi } from "@/types/ui";
import type { Account } from "@/types/domain";

/* ==========================================================================
   StatementDrillDownDrawer — lists every CoA account feeding a tapped
   statement line with its ending amount, % share, and a working
   "عرض الأستاذ العام" deep-link button.
   ========================================================================== */

interface StatementDrillDownDrawerProps {
  api: AppApi;
  open: boolean;
  onClose: () => void;
  titleAr: string;
  titleEn: string;
  accountCodes: string[];
  amountMinor: number;
  onOpenLedger: (accountCode: string) => void;
}

export default function StatementDrillDownDrawer({
  api,
  open,
  onClose,
  titleAr,
  titleEn,
  accountCodes,
  amountMinor,
  onOpenLedger,
}: StatementDrillDownDrawerProps) {
  const { state, isEn } = api;
  const postedEntries = useMemo(
    () => (state.journalEntries ?? []).filter((entry) => entry.status === "posted"),
    [state.journalEntries],
  );

  const allAccounts = useMemo(() => {
    const map = new Map<string, Account>();
    for (const account of BASELINE_ACCOUNTS) map.set(account.code, account);
    for (const account of state.customAccounts ?? []) {
      map.set(account.code, account);
    }
    for (const account of RESERVED_EXPANSION_ACCOUNTS) {
      map.set(account.code, account);
    }
    return Array.from(map.values());
  }, [state.customAccounts]);

  const rows = useMemo(() => {
    return accountCodes
      .map((code) => {
        const account = allAccounts.find((item) => item.code === code);
        if (!account) return null;
        let net = 0;
        for (const entry of postedEntries) {
          for (const line of entry.lines) {
            if (line.accountCode !== code) continue;
            net += line.debitMinor - line.creditMinor;
          }
        }
        const normal = account.normalBalance === "debit" ? net : -net;
        const share = amountMinor !== 0 ? Math.abs((normal / amountMinor) * 100) : 0;
        return { account, net, normal, share };
      })
      .filter((row): row is NonNullable<typeof row> => row !== null);
  }, [accountCodes, allAccounts, postedEntries, amountMinor]);

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={isEn ? "Statement line drill-down" : "تفصيل سطر القائمة"}
      subtitle={isEn ? titleEn : titleAr}
      footer={
        <button type="button" className="emg-btn emg-btn-primary w-full" onClick={onClose}>
          {isEn ? "Close" : "إغلاق"}
        </button>
      }
    >
      <div className="space-y-3">
        <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
          <p className="text-[11px] text-[var(--emg-muted)]">{isEn ? titleEn : titleAr}</p>
          <p className="mt-1 text-lg font-bold text-[var(--emg-ink)]">
            <Money minor={amountMinor} currency={false} />
          </p>
          <p className="mt-1 text-[10px] text-[var(--emg-muted)]">
            {isEn ? "All posted entries up to the statement date." : "كل القيود المرحّلة حتى تاريخ القائمة."}
          </p>
        </div>

        <div className="space-y-1.5">
          {rows.map((row) => (
            <div
              key={row.account.code}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-2.5"
            >
              <div className="min-w-0">
                <p className="num-tabular text-xs font-bold text-[var(--emg-ink)]" dir="ltr">
                  {row.account.code}
                </p>
                <p className="truncate text-[11px] text-[var(--emg-muted)]">
                  {isEn ? row.account.nameEn : row.account.nameAr}
                </p>
                <p className="num-tabular text-[10px] text-[var(--emg-muted)]" dir="ltr">
                  {formatMoneyMinor(row.normal)} · {row.share.toFixed(2)}%
                </p>
              </div>
              <button
                type="button"
                className="emg-btn emg-btn-secondary min-h-11 px-3 text-[11px]"
                onClick={() => {
                  onClose();
                  onOpenLedger(row.account.code);
                }}
              >
                <BookOpen size={13} aria-hidden="true" />
                {isEn ? "General ledger" : "عرض الأستاذ العام"}
                <ChevronRight size={13} aria-hidden="true" className="rtl:rotate-180" />
              </button>
            </div>
          ))}
          {rows.length === 0 ? (
            <p className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 text-center text-xs text-[var(--emg-muted)]">
              {isEn ? "No accounts feed this line yet." : "مفيش حسابات بتغذي السطر ده لسه."}
            </p>
          ) : null}
        </div>

        <p className="emg-banner-info flex items-start gap-2">
          <ArrowLeftRight size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
          <span>
            {isEn
              ? "Drill down into the general ledger to inspect every movement behind this figure."
              : "افتح الأستاذ العام لمراجعة كل حركة وراء الرقم."}
          </span>
        </p>
      </div>
    </Drawer>
  );
}
