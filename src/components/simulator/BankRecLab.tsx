import { useMemo, useState } from "react";
import { AlertTriangle, Ban, Check, Landmark, Scale } from "lucide-react";
import { Money } from "@/components/common/Amount";
import {
  BANK_REC_CONFIG,
  BANK_REC_ITEMS,
} from "@/data/simulatorTasksPart2";
import { formatDateDDMMYYYY } from "@/utils/money";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   BankRecLab (Task 17) — Interactive Bank Reconciliation Lab.
   Book before = 616,200.00 Dr | Bank Statement = 628,800.00 Cr
   Adjusted Book (620,800.00) === Adjusted Bank (620,800.00), diff 0.00.
   Blocks duplicate adjustment entry for unpresented rent payment (8,000.00).
   ========================================================================== */

interface BankRecLabProps {
  api: AppApi;
}

export default function BankRecLab({ api }: BankRecLabProps) {
  const { state, isEn } = api;
  const sim = state.simulatorState;
  const matchedIds = sim?.task17MatchedIds ?? [];
  const feesPosted = Boolean(sim?.task17FeesPosted);
  const depositPosted = Boolean(sim?.task17DepositPosted);
  const isCompleted = Boolean(sim?.taskProgress.sim_t17?.completed);
  const [trapAlert, setTrapAlert] = useState(false);

  // Live company 1020 balance from simulatorState.entries
  const liveBookBalanceMinor = useMemo(() => {
    let net = 0;
    for (const entry of sim?.entries ?? []) {
      if (entry.status !== "posted") continue;
      for (const line of entry.lines) {
        if (line.accountCode === "1020") {
          net += line.debitMinor - line.creditMinor;
        }
      }
    }
    return net;
  }, [sim?.entries]);

  const adjustedBookMinor =
    BANK_REC_CONFIG.companyBookBeforeMinor +
    (depositPosted ? 500000 : 0) -
    (feesPosted ? 40000 : 0);

  const outMatched = matchedIds.includes("br_out");
  const adjustedBankMinor =
    BANK_REC_CONFIG.bankStatementEndingMinor - (outMatched ? 800000 : 0);

  const diffMinor = adjustedBookMinor - adjustedBankMinor;
  const readyToFinish =
    feesPosted && depositPosted && outMatched && diffMinor === 0;

  return (
    <div className="space-y-3">
      {/* Educational banner explaining Cr perspective */}
      <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 text-xs">
        <p className="flex items-center gap-1.5 font-bold text-[var(--emg-ink)]">
          <Landmark size={15} className="text-[var(--emg-brand)]" aria-hidden="true" />
          {isEn
            ? "Why does the bank statement show Credit (Cr)?"
            : "ليه كشف البنك بيظهر رصيدك «دائن (Cr)» مش مدين؟"}
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
          {isEn
            ? "In your books, Bank 1020 is an Asset (Debit). In the bank's books, your deposit is a Liability owed to you (Credit). Both describe the exact same money from opposite sides."
            : "في دفاترك، البنك (1020) أصل طبيعته مدين (Dr). أما في دفاتر البنك نفسه، ففلوسك التزام على البنك لصالحك، فعشان كده تظهر دائن (Cr) — نفس الفلوس لكن من منظورين مختلفين!"}
        </p>
      </div>

      {/* Live 2-column reconciliation summary */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3 text-xs">
          <p className="font-bold text-[var(--emg-ink)]">
            {isEn ? "Company Books Side (1020 Dr)" : "جانب دفاتر الشركة (حساب 1020 مدين)"}
          </p>
          <div className="mt-2 space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span>{isEn ? "Before adjustments" : "الرصيد قبل التسويات"}</span>
              <Money minor={BANK_REC_CONFIG.companyBookBeforeMinor} currency={false} />
            </div>
            <div className="flex justify-between">
              <span>{isEn ? "+ Direct deposit (Afaq)" : "+ إيداع عميل مباشر (الأفق)"}</span>
              <Money
                minor={depositPosted ? 500000 : 0}
                currency={false}
                className={depositPosted ? "font-bold text-[var(--emg-success)]" : "text-[var(--emg-muted)]"}
              />
            </div>
            <div className="flex justify-between">
              <span>{isEn ? "− Bank fees" : "− مصروفات وعمولات بنكية"}</span>
              <Money
                minor={feesPosted ? -40000 : 0}
                currency={false}
                className={feesPosted ? "font-bold text-[var(--emg-danger-text)]" : "text-[var(--emg-muted)]"}
              />
            </div>
            <div className="flex justify-between border-t border-[var(--emg-border)] pt-1 font-bold">
              <span>{isEn ? "Adjusted Book Balance" : "الرصيد الدفتري المعدّل"}</span>
              <Money minor={adjustedBookMinor} currency={false} />
            </div>
            <div className="flex justify-between text-[10px] text-[var(--emg-muted)]">
              <span>{isEn ? "Live GL 1020 balance" : "الرصيد الحي لـ 1020 بالمحاكي"}</span>
              <Money minor={liveBookBalanceMinor} currency={false} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3 text-xs">
          <p className="font-bold text-[var(--emg-ink)]">
            {isEn ? "Bank Statement Side (Cr)" : "جانب كشف حساب البنك (دائن Cr)"}
          </p>
          <div className="mt-2 space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span>{isEn ? "Statement ending balance" : "رصيد كشف البنك الختامي"}</span>
              <Money minor={BANK_REC_CONFIG.bankStatementEndingMinor} currency={false} />
            </div>
            <div className="flex justify-between text-[10px] text-[var(--emg-muted)]">
              <span>{isEn ? "(Cleared base movements)" : "(صافي الحركات المتطابقة)"}</span>
              <Money minor={BANK_REC_CONFIG.clearedBaseMovementsMinor} currency={false} />
            </div>
            <div className="flex justify-between">
              <span>{isEn ? "− Unpresented rent (#RENT-JAN-01)" : "− دفع إيجار معلق لم يُصرف"}</span>
              <Money
                minor={outMatched ? -800000 : 0}
                currency={false}
                className={outMatched ? "font-bold text-[var(--emg-danger-text)]" : "text-[var(--emg-muted)]"}
              />
            </div>
            <div className="flex justify-between border-t border-[var(--emg-border)] pt-1 font-bold">
              <span>{isEn ? "Adjusted Bank Balance" : "الرصيد البنكي المعدّل"}</span>
              <Money minor={adjustedBankMinor} currency={false} />
            </div>
          </div>
        </div>
      </div>

      {/* Difference bar */}
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-2 rounded-xl border p-2.5 text-xs font-bold",
          diffMinor === 0
            ? "border-[var(--emg-success)] bg-[var(--emg-success-bg)] text-[var(--emg-success)]"
            : "border-[var(--emg-warning)] bg-[var(--emg-warning-bg)] text-[var(--emg-warning)]",
        )}
      >
        <span className="flex items-center gap-1.5">
          <Scale size={14} aria-hidden="true" />
          {diffMinor === 0
            ? isEn
              ? "Reconciled! Adjusted Book === Adjusted Bank ✓"
              : "تطابق تام! الرصيد الدفتري المعدّل === البنكي المعدّل ✓"
            : isEn
              ? "Reconciliation variance remaining"
              : "مازال يوجد فرق في مذكرة التسوية"}
        </span>
        <Money minor={diffMinor} currency={false} />
      </div>

      {/* 3 Reconciling Items */}
      <div className="space-y-2.5">
        {BANK_REC_ITEMS.map((item) => {
          const isPosted =
            item.id === "br_fee"
              ? feesPosted
              : item.id === "br_dep"
                ? depositPosted
                : outMatched;
          return (
            <div
              key={item.id}
              className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3 text-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-[var(--emg-ink)]">
                    {isEn ? item.titleEn : item.titleAr}
                  </p>
                  <p className="num-tabular text-[10px] text-[var(--emg-muted)]" dir="ltr">
                    {item.ref} · {formatDateDDMMYYYY(item.dateISO)}
                  </p>
                </div>
                <Money
                  minor={item.amountMinor}
                  currency={false}
                  className="text-xs font-bold"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-[var(--emg-muted)]">
                {isEn ? item.descriptionEn : item.descriptionAr}
              </p>

              <div className="mt-2.5 flex flex-wrap gap-2">
                {item.requiresBookEntry ? (
                  isPosted ? (
                    <span className="emg-badge emg-badge-success">
                      <Check size={11} aria-hidden="true" />
                      {isEn ? "Adjustment entry posted ✓" : "تم ترحيل قيد التسوية ✓"}
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={state.demoRole === "REVIEWER"}
                      onClick={() => {
                        const res = api.postSimulatorTask17Adjustment(
                          item.id as "br_fee" | "br_dep",
                        );
                        api.showToast(
                          res.ok
                            ? isEn
                              ? "Bank adjustment posted ✓"
                              : "تم ترحيل قيد التسوية البنكية ✓"
                            : res.error ?? "تعذر الترحيل",
                          res.ok ? "success" : "error",
                        );
                      }}
                      className="relative z-10 emg-btn min-h-10 bg-[var(--emg-brand)] px-3 text-[11px] text-white"
                    >
                      {item.id === "br_fee"
                        ? isEn
                          ? "Post fees (Dr 5060 / Cr 1020)"
                          : "ترحيل عمولات بنكية (5060 / 1020)"
                        : isEn
                          ? "Post deposit (Dr 1020 / Cr 1030)"
                          : "ترحيل إيداع العميل (1020 / 1030)"}
                    </button>
                  )
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => api.toggleSimulatorTask17Match("br_out")}
                      className={cn(
                        "relative z-10 emg-btn min-h-10 px-3 text-[11px]",
                        outMatched
                          ? "border border-[var(--emg-success)] bg-[var(--emg-success-bg)] text-[var(--emg-success)]"
                          : "bg-[var(--emg-brand)] text-white",
                      )}
                    >
                      {outMatched ? (
                        <>
                          <Check size={13} aria-hidden="true" />
                          {isEn
                            ? "Added to Bank side (no entry)"
                            : "مُدرج في جانب البنك فقط (بدون قيد) ✓"}
                        </>
                      ) : isEn ? (
                        "List on Bank side only (no entry)"
                      ) : (
                        "إدراج في جانب البنك فقط (بدون قيد)"
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTrapAlert(true)}
                      className="relative z-10 emg-btn min-h-10 border border-[var(--emg-warning)] bg-[var(--emg-warning-bg)] px-3 text-[11px] text-[var(--emg-warning)]"
                    >
                      <Ban size={13} aria-hidden="true" />
                      {isEn
                        ? "Post adjusting entry for 8,000.00"
                        : "اعمل قيد تسوية للـ 8,000.00 المعلقة"}
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {trapAlert ? (
        <div className="rounded-xl border border-[var(--emg-danger)] bg-[#FDECEC] p-3 text-xs text-[var(--emg-danger-text)]">
          <p className="font-bold">
            <AlertTriangle size={14} className="me-1 inline" aria-hidden="true" />
            {isEn
              ? "Blocked! Never post a second entry for unpresented payments."
              : "ممنوع! المدفوعات المعلقة (#RENT-JAN-01) مسجّلة بالفعل في دفاترنا!"}
          </p>
          <p className="mt-1 text-[11px]">
            {isEn
              ? "#RENT-JAN-01 was already booked on 26/01/2026 (Dr 5030 / Cr 1020). Adding another entry would double Rent expense and break the bank balance!"
              : "تم تسجيل الإيجار يوم 26/01/2026 (من 5030 إلى 1020). عمل قيد ثاني سيضاعف مصروف الإيجار ويخصم 8,000.00 مرتين من البنك! هي فقط لم تصل للبنك بعد."}
          </p>
        </div>
      ) : null}

      {isCompleted ? (
        <div className="rounded-xl border border-[var(--emg-success)] bg-[var(--emg-success-bg)] p-3 text-xs font-bold text-[var(--emg-success)]">
          <Check size={14} className="me-1 inline" aria-hidden="true" />
          {isEn
            ? "Bank Reconciliation approved: 620,800.00 === 620,800.00 (Diff 0.00 ✓)"
            : "تم اعتماد مذكرة تسوية البنك: 620,800.00 === 620,800.00 (الفرق 0.00 ✓)"}
        </div>
      ) : (
        <button
          type="button"
          disabled={!readyToFinish || state.demoRole === "REVIEWER"}
          onClick={() => {
            const res = api.completeSimulatorTask17();
            api.showToast(
              res.ok
                ? isEn
                  ? "Bank reconciliation completed ✓"
                  : "تم إتمام تسوية البنك بنجاح ✓"
                : res.error ?? "أكمل بنود التسوية أولًا",
              res.ok ? "success" : "error",
            );
          }}
          className={cn(
            "relative z-10 emg-btn w-full",
            readyToFinish && state.demoRole !== "REVIEWER"
              ? "bg-[var(--emg-brand)] text-white"
              : "bg-[var(--emg-surface-alt)] text-[var(--emg-muted)]",
          )}
        >
          <Check size={15} aria-hidden="true" />
          {isEn
            ? "Approve Bank Reconciliation (Diff 0.00)"
            : "اعتماد مذكرة تسوية البنك (الفرق 0.00)"}
        </button>
      )}
    </div>
  );
}
