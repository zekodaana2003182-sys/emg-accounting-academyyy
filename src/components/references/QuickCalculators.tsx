import { useState, type ReactNode, useEffect } from "react";
import { routeDetail, writeRouteDetail } from "@/utils/routeHash";
import { Calculator } from "lucide-react";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   QuickCalculators — الحاسبات السريعة (المرجع الفني)
   Five instant local calculators (no server) behind a top switcher, one
   visible at a time: VAT inclusive/exclusive, Margin vs Markup, target
   selling price, straight-line depreciation (SLN), and break-even.
   All amounts in EGP with Latin tabular numerals.
   ========================================================================== */

const moneyFmt = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const percentFmt = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/* Strict numbers: digits (Latin or Arabic-Indic), one decimal point, optional thousands
   commas and a leading minus. "11400abc" is rejected (no more silent 0.00). */
function normalizeNumText(value: string): string {
  return value
    .trim()
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[٬,\s]/g, "")
    .replace(/٫/g, ".");
}
function isNumText(value: string): boolean {
  return /^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(normalizeNumText(value));
}
function parseNum(value: string): number {
  return isNumText(value) ? Number(normalizeNumText(value)) : Number.NaN;
}
const invalidMsg = (isEn: boolean) => (isEn ? "Enter a valid number." : "أدخل رقمًا صحيحًا");
const negativeMsg = (isEn: boolean) => (isEn ? "Values must be zero or more." : "القيم لازم تكون صفر أو أكبر — مفيش أرقام سالبة هنا");

function money(value: number): string {
  return moneyFmt.format(Math.round((value + Number.EPSILON) * 100) / 100);
}

function Field({
  label,
  value,
  onChange,
  suffix,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  suffix?: string;
}) {
  return (
    <label className="block">
      <span className="emg-label">{label}</span>
      <span className="flex items-stretch gap-1.5">
        <input
          dir="ltr"
          inputMode="decimal"
          className="emg-input num-tabular min-w-0 flex-1"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="0.00"
          aria-invalid={!isNumText(value)}
        />
        {suffix ? (
          <span className="num-tabular flex shrink-0 items-center rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-2.5 text-[11px] font-bold text-[var(--emg-muted)]">
            {suffix}
          </span>
        ) : null}
      </span>
      {!isNumText(value) ? (
        <span role="alert" className="mt-1 block text-[11px] font-bold text-[#B42E2A]">أدخل رقمًا صحيحًا</span>
      ) : null}
    </label>
  );
}

function ResultRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-[#EAE8E1] py-1.5 last:border-b-0">
      <span className="text-[11px] font-semibold text-[var(--emg-muted)]">{label}</span>
      <span dir="ltr" className={cn("num-tabular text-xs text-[var(--emg-ink)]", strong && "text-sm font-bold text-[#047857]")}>
        {value}
      </span>
    </div>
  );
}

function CalcError({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded-lg border border-[var(--emg-danger)] bg-[#FDECEC] px-3 py-2 text-[11px] font-semibold leading-relaxed text-[#B42E2A]"
    >
      {children}
    </p>
  );
}

function CalcCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-[var(--emg-border)] bg-white p-4">
      <h3 className="text-sm font-bold text-[var(--emg-ink)]">{title}</h3>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

function VatCalculator({ isEn, defaultRate }: { isEn: boolean; defaultRate: number }) {
  const [amount, setAmount] = useState("10000");
  /* Starts from the training-tax rate saved in the settings (14% by default). */
  const [rate, setRate] = useState(String(defaultRate));
  const [inclusive, setInclusive] = useState(false);

  const value = parseNum(amount);
  const rateValue = parseNum(rate);
  const net = inclusive ? value / (1 + rateValue / 100) : value;
  const vat = inclusive ? value - net : (value * rateValue) / 100;
  const gross = inclusive ? value : value + vat;
  const vatError = !isNumText(amount) || !isNumText(rate)
    ? invalidMsg(isEn)
    : value < 0
      ? negativeMsg(isEn)
      : rateValue < 0 || rateValue > 100
        ? isEn ? "The VAT rate must be between 0% and 100%." : "نسبة الضريبة لازم تكون بين 0 و100%"
        : "";

  return (
    <CalcCard title={isEn ? "VAT calculator (EGP)" : "حاسبة ضريبة القيمة المضافة VAT (بالجنيه)"}>
      <div className="grid grid-cols-2 gap-1.5 rounded-full border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-1" role="group" aria-label={isEn ? "VAT mode" : "وضع الضريبة"}>
        {(
          [
            { id: false, ar: "غير شامل الضريبة", en: "Net (excl.)" },
            { id: true, ar: "شامل الضريبة", en: "Gross (incl.)" },
          ] as const
        ).map((option) => (
          <button
            key={String(option.id)}
            type="button"
            aria-pressed={inclusive === option.id}
            onClick={() => setInclusive(option.id)}
            className={cn(
              "relative z-10 min-h-9 cursor-pointer rounded-full px-2 text-[11px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40",
              inclusive === option.id ? "bg-[#047857] text-white" : "text-[var(--emg-ink)] hover:bg-white",
            )}
          >
            {isEn ? option.en : option.ar}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Field
          label={inclusive ? (isEn ? "Gross amount" : "المبلغ الشامل") : isEn ? "Net amount" : "المبلغ الصافي"}
          value={amount}
          onChange={setAmount}
          suffix="EGP"
        />
        <Field label={isEn ? "VAT rate" : "نسبة الضريبة"} value={rate} onChange={setRate} suffix="%" />
      </div>
      {vatError ? (
        <CalcError>{vatError}</CalcError>
      ) : (
        <div>
          <ResultRow label={isEn ? "Net (before VAT)" : "الصافي قبل الضريبة"} value={money(net)} />
          <ResultRow label={isEn ? "VAT amount" : "قيمة الضريبة"} value={money(vat)} />
          <ResultRow label={isEn ? "Gross (with VAT)" : "الإجمالي بالضريبة"} value={money(gross)} strong />
        </div>
      )}
      <p className="text-[10px] leading-relaxed text-[var(--emg-muted)]">
        {isEn
          ? "Default rate follows the rate in force at the time of use — adjust it whenever the official rate changes."
          : "المعدل الافتراضي وفق النسبة السارية وقت الاستخدام — عدّله فورًا لو تغيّرت النسبة الرسمية."}
      </p>
    </CalcCard>
  );
}

function MarginMarkupCalculator({ isEn }: { isEn: boolean }) {
  const [cost, setCost] = useState("7000");
  const [price, setPrice] = useState("10000");

  const costValue = parseNum(cost);
  const priceValue = parseNum(price);
  const profit = priceValue - costValue;
  const priceValid = priceValue > 0;
  const costValid = costValue > 0;
  const margin = priceValid ? (profit / priceValue) * 100 : 0;
  const markup = costValid ? (profit / costValue) * 100 : 0;
  const marginError = !isNumText(cost) || !isNumText(price) ? invalidMsg(isEn) : costValue < 0 || priceValue < 0 ? negativeMsg(isEn) : "";

  return (
    <CalcCard title={isEn ? "Margin vs Markup" : "حاسبة هامش الربح مقابل الإضافة على التكلفة"}>
      <div className="grid grid-cols-2 gap-2">
        <Field label={isEn ? "Cost" : "التكلفة"} value={cost} onChange={setCost} suffix="EGP" />
        <Field label={isEn ? "Selling price" : "سعر البيع"} value={price} onChange={setPrice} suffix="EGP" />
      </div>
      {marginError ? (
        <CalcError>{marginError}</CalcError>
      ) : !priceValid ? (
        <CalcError>{isEn ? "Selling price must be greater than zero." : "سعر البيع لازم يكون أكبر من صفر"}</CalcError>
      ) : (
        <div data-testid="margin-markup-results">
          <ResultRow label={isEn ? "Profit" : "الربح"} value={money(profit)} />
          {priceValid ? (
            <ResultRow label={isEn ? "Margin (profit ÷ price)" : "هامش الربح (الربح ÷ سعر البيع)"} value={`${percentFmt.format(margin)}%`} strong />
          ) : null}
          <ResultRow
            label={isEn ? "Markup (profit ÷ cost)" : "الإضافة (الربح ÷ التكلفة)"}
            value={costValid ? `${percentFmt.format(markup)}%` : isEn ? "N/A" : "غير متاحة"}
            strong
          />
        </div>
      )}
      <p className="text-[10px] leading-relaxed text-[var(--emg-muted)]">
        {isEn
          ? "Same profit, two different denominators: margin is measured on price, markup on cost — never mix them in negotiations."
          : "نفس الربح بمقامين مختلفين: الهامش على سعر البيع والإضافة على التكلفة — ما تخلطهمش في التفاوض."}
      </p>
    </CalcCard>
  );
}

function TargetPriceCalculator({ isEn }: { isEn: boolean }) {
  const [targetCost, setTargetCost] = useState("7000");
  const [targetPercent, setTargetPercent] = useState("30");
  const [targetMode, setTargetMode] = useState<"margin" | "markup">("margin");

  const targetCostValue = parseNum(targetCost);
  const targetValue = parseNum(targetPercent);
  /* The target percent must be above zero; a margin must also stay below 100%
     (price = cost ÷ (1 − margin) is undefined at 100% and negative above it). */
  const targetError =
    !isNumText(targetCost) || !isNumText(targetPercent)
      ? invalidMsg(isEn)
      : targetCostValue < 0
        ? negativeMsg(isEn)
        : targetValue <= 0
      ? isEn
        ? "The percent must be greater than zero."
        : "النسبة لازم تكون أكبر من صفر"
      : targetMode === "margin" && targetValue >= 100
        ? isEn
          ? "The margin must be less than 100%."
          : "نسبة الهامش لازم تكون أقل من 100%"
        : "";
  const targetPrice =
    targetMode === "margin"
      ? targetCostValue / (1 - targetValue / 100)
      : targetCostValue * (1 + targetValue / 100);

  return (
    <CalcCard title={isEn ? "Selling price from a target percent" : "حاسبة سعر البيع من نسبة مستهدفة"}>
      <div className="grid grid-cols-2 gap-1.5" role="group" aria-label={isEn ? "Target mode" : "نوع النسبة المستهدفة"}>
        {(
          [
            { id: "margin" as const, ar: "هامش على السعر", en: "Margin" },
            { id: "markup" as const, ar: "إضافة على التكلفة", en: "Markup" },
          ]
        ).map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={targetMode === option.id}
            onClick={() => setTargetMode(option.id)}
            className={cn(
              "min-h-9 cursor-pointer rounded-full border px-2 text-[11px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40",
              targetMode === option.id
                ? "relative z-10 border-[#047857] bg-[#047857] text-white"
                : "border-[var(--emg-border)] bg-white text-[var(--emg-ink)] hover:border-[#047857]/40",
            )}
          >
            {isEn ? option.en : option.ar}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Field label={isEn ? "Cost" : "التكلفة"} value={targetCost} onChange={setTargetCost} suffix="EGP" />
        <Field label={isEn ? "Target" : "النسبة المستهدفة"} value={targetPercent} onChange={setTargetPercent} suffix="%" />
      </div>
      {targetError ? (
        <CalcError>{targetError}</CalcError>
      ) : (
        <div>
          <ResultRow label={isEn ? "Required selling price" : "سعر البيع المطلوب"} value={money(targetPrice)} strong />
        </div>
      )}
      <p className="text-[10px] leading-relaxed text-[var(--emg-muted)]">
        {isEn
          ? "Margin targets divide by (1 − margin); markup targets multiply by (1 + markup)."
          : "نسبة الهامش تقسم على (1 − الهامش)، ونسبة الإضافة تضرب في (1 + الإضافة)."}
      </p>
    </CalcCard>
  );
}

function DepreciationCalculator({ isEn }: { isEn: boolean }) {
  const [cost, setCost] = useState("120000");
  const [salvage, setSalvage] = useState("20000");
  const [life, setLife] = useState("5");
  const [elapsed, setElapsed] = useState("2");

  const costValue = parseNum(cost);
  const salvageValue = parseNum(salvage);
  const depError = [cost, salvage, life, elapsed].some((field) => !isNumText(field))
    ? invalidMsg(isEn)
    : costValue <= 0
      ? isEn ? "The asset cost must be greater than zero." : "تكلفة الأصل لازم تكون أكبر من صفر"
      : salvageValue < 0 || parseNum(elapsed) < 0
        ? negativeMsg(isEn)
        : salvageValue > costValue
          ? isEn ? "Salvage value is greater than the asset cost — check the figures." : "القيمة التخريدية أكبر من تكلفة الأصل — راجع الأرقام"
          : "";
  const lifeValue = Math.max(parseNum(life), 0);
  const lifeValid = lifeValue >= 1;
  const depreciable = Math.max(costValue - salvageValue, 0);
  const annual = lifeValid ? depreciable / lifeValue : 0;
  const monthly = annual / 12;
  /* Elapsed years are capped at the useful life: an asset can never be
     depreciated by more than its depreciable amount. */
  const elapsedRaw = Math.max(parseNum(elapsed), 0);
  const elapsedValue = lifeValid ? Math.min(elapsedRaw, lifeValue) : 0;
  const elapsedCapped = lifeValid && elapsedRaw > lifeValue;
  const accumulated = Math.min(annual * elapsedValue, depreciable);
  const bookValue = costValue - accumulated;

  return (
    <CalcCard title={isEn ? "Straight-line depreciation (SLN)" : "حاسبة الإهلاك — القسط الثابت"}>
      <div className="grid grid-cols-2 gap-2">
        <Field label={isEn ? "Asset cost" : "تكلفة الأصل"} value={cost} onChange={setCost} suffix="EGP" />
        <Field label={isEn ? "Salvage value" : "القيمة التخريدية"} value={salvage} onChange={setSalvage} suffix="EGP" />
        <Field label={isEn ? "Useful life (years)" : "العمر الإنتاجي (سنوات)"} value={life} onChange={setLife} suffix={isEn ? "yrs" : "سنة"} />
        <Field label={isEn ? "Years elapsed" : "سنوات منقضية"} value={elapsed} onChange={setElapsed} suffix={isEn ? "yrs" : "سنة"} />
      </div>
      {depError ? (
        <CalcError>{depError}</CalcError>
      ) : !lifeValid ? (
        <CalcError>{isEn ? "The useful life must be at least 1 year." : "العمر الإنتاجي لازم يكون سنة على الأقل"}</CalcError>
      ) : (
        <>
          <div>
            <ResultRow label={isEn ? "Depreciable amount (cost − salvage)" : "القيمة القابلة للإهلاك (التكلفة − التخريدية)"} value={money(depreciable)} />
            <ResultRow label={isEn ? "Annual depreciation" : "القسط السنوي"} value={money(annual)} strong />
            <ResultRow label={isEn ? "Monthly depreciation" : "القسط الشهري"} value={money(monthly)} />
            <ResultRow label={isEn ? "Accumulated depreciation" : "مجمع الإهلاك حتى الآن"} value={money(accumulated)} />
            <ResultRow label={isEn ? "Book value (NBV)" : "الرصيد الدفتري (NBV)"} value={money(bookValue)} strong />
          </div>
          {elapsedCapped ? (
            <p className="text-[10px] leading-relaxed text-[var(--emg-muted)]">
              {isEn
                ? "Years elapsed are capped at the useful life — the asset is fully depreciated."
                : "السنوات المنقضية اتقصّت عند العمر الإنتاجي — الأصل اتهلك بالكامل."}
            </p>
          ) : null}
        </>
      )}
    </CalcCard>
  );
}

function BreakEvenCalculator({ isEn }: { isEn: boolean }) {
  const [fixed, setFixed] = useState("60000");
  const [price, setPrice] = useState("250");
  const [variable, setVariable] = useState("150");
  const [targetProfit, setTargetProfit] = useState("20000");

  const fixedValue = parseNum(fixed);
  const priceValue = parseNum(price);
  const variableValue = parseNum(variable);
  const contribution = priceValue - variableValue;
  const contributionRatio = priceValue > 0 ? (contribution / priceValue) * 100 : 0;
  const breakEvenUnits = contribution > 0 ? Math.ceil(fixedValue / contribution) : 0;
  // Exact break-even sales = fixed ÷ contribution ratio (units are rounded UP to whole units).
  const breakEvenValue = contribution > 0 ? (fixedValue * priceValue) / contribution : 0;
  const targetProfitValue = parseNum(targetProfit);
  const targetUnits = contribution > 0 ? Math.ceil((fixedValue + targetProfitValue) / contribution) : 0;
  const targetSalesValue = contribution > 0 ? ((fixedValue + targetProfitValue) * priceValue) / contribution : 0;
  const beError = [fixed, price, variable, targetProfit].some((field) => !isNumText(field))
    ? invalidMsg(isEn)
    : fixedValue < 0 || priceValue < 0 || variableValue < 0 || targetProfitValue < 0
      ? negativeMsg(isEn)
      : "";

  return (
    <CalcCard title={isEn ? "Break-even point" : "حاسبة نقطة التعادل"}>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Field label={isEn ? "Fixed costs" : "التكاليف الثابتة"} value={fixed} onChange={setFixed} suffix="EGP" />
        <Field label={isEn ? "Price / unit" : "سعر الوحدة"} value={price} onChange={setPrice} suffix="EGP" />
        <Field label={isEn ? "Variable / unit" : "متغير الوحدة"} value={variable} onChange={setVariable} suffix="EGP" />
        <Field label={isEn ? "Target profit" : "الربح المستهدف"} value={targetProfit} onChange={setTargetProfit} suffix="EGP" />
      </div>
      {beError ? (
        <CalcError>{beError}</CalcError>
      ) : contribution <= 0 ? (
        <p className="rounded-lg border border-[var(--emg-danger)] bg-[#FDECEC] px-3 py-2 text-[11px] font-semibold leading-relaxed text-[#B42E2A]">
          {isEn
            ? "Contribution margin is zero or negative: the price must exceed the variable cost per unit first."
            : "هامش المساهمة صفر أو سالب: لازم سعر الوحدة يكون أكبر من تكلفتها المتغيرة الأول."}
        </p>
      ) : (
        <div>
          <ResultRow label={isEn ? "Contribution margin / unit" : "هامش مساهمة الوحدة"} value={money(contribution)} />
          <ResultRow label={isEn ? "Contribution ratio" : "نسبة هامش المساهمة"} value={`${percentFmt.format(contributionRatio)}%`} />
          <ResultRow label={isEn ? "Break-even units" : "نقطة التعادل بالوحدات"} value={`${breakEvenUnits.toLocaleString("en-US")} ${isEn ? "units" : "وحدة"}`} strong />
          <ResultRow label={isEn ? "Break-even sales (fixed ÷ CM ratio)" : "نقطة التعادل بالقيمة (الثابت ÷ نسبة المساهمة)"} value={money(breakEvenValue)} strong />
          <ResultRow label={isEn ? "Units for target profit" : "الوحدات المطلوبة للربح المستهدف"} value={`${targetUnits.toLocaleString("en-US")} ${isEn ? "units" : "وحدة"}`} />
          <ResultRow label={isEn ? "Target sales ((fixed + target profit) ÷ CM ratio)" : "المبيعات المستهدفة ((الثابت + الربح المستهدف) ÷ نسبة المساهمة)"} value={money(targetSalesValue)} strong />
        </div>
      )}
    </CalcCard>
  );
}

type CalcId = "vat" | "margin" | "target" | "depreciation" | "breakeven";

const CALC_TABS: { id: CalcId; ar: string; en: string }[] = [
  { id: "vat", ar: "ضريبة VAT", en: "VAT" },
  { id: "margin", ar: "الهامش والإضافة", en: "Margin vs Markup" },
  { id: "target", ar: "سعر البيع المستهدف", en: "Target price" },
  { id: "depreciation", ar: "الإهلاك", en: "Depreciation" },
  { id: "breakeven", ar: "نقطة التعادل", en: "Break-even" },
];

const CALC_BASE = "#references/calculators";
function calcFromHash(): CalcId | null {
  if (!window.location.hash.startsWith(CALC_BASE)) return null;
  const detail = routeDetail();
  return CALC_TABS.some((tab) => tab.id === detail) ? (detail as CalcId) : null;
}

export default function QuickCalculators({ api, description }: { api: AppApi; description?: string }) {
  const { isEn } = api;
  const [activeCalc, setActiveCalcState] = useState<CalcId>(() => calcFromHash() ?? "vat");
  /* Calculator tab ↔ URL (#references/calculators/<id>) for refresh and back/forward. */
  const setActiveCalc = (next: CalcId) => {
    setActiveCalcState(next);
    if (window.location.hash.startsWith(CALC_BASE)) writeRouteDetail(CALC_BASE, next);
  };
  useEffect(() => {
    const sync = () => {
      if (!window.location.hash.startsWith(CALC_BASE)) return;
      setActiveCalcState(calcFromHash() ?? "vat");
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  return (
    <section data-testid="quick-calculators" className="space-y-3">
      <header data-testid="quick-calculators-header">
        <h2 className="flex items-center gap-2 text-base font-bold text-[var(--emg-ink)]">
          <Calculator size={17} aria-hidden="true" className="text-[var(--emg-brand)]" />
          {isEn ? "Quick calculators" : "الحاسبات السريعة"}
        </h2>
        {description ? <p className="mt-1 max-w-[46ch] text-xs leading-relaxed text-slate-600 sm:text-[13px]">{description}</p> : null}
      </header>
      <div
        className="flex gap-1.5 overflow-x-auto pb-1"
        role="tablist"
        aria-label={isEn ? "Choose a calculator" : "اختار الحاسبة"}
      >
        {CALC_TABS.map((tab) => {
          const active = activeCalc === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveCalc(tab.id)}
              className={cn(
                "relative z-10 inline-flex min-h-10 shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full border px-3.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]",
                active
                  ? "border-[#047857] bg-[#047857] text-white"
                  : "border-[var(--emg-border)] bg-white text-[var(--emg-ink)] hover:border-[#047857]/40",
              )}
            >
              {isEn ? tab.en : tab.ar}
            </button>
          );
        })}
      </div>
      <div className={cn(activeCalc !== "vat" && "hidden")}>
        <VatCalculator isEn={isEn} defaultRate={api.state.taxConfig.defaultRatePercent} />
      </div>
      <div className={cn(activeCalc !== "margin" && "hidden")}>
        <MarginMarkupCalculator isEn={isEn} />
      </div>
      <div className={cn(activeCalc !== "target" && "hidden")}>
        <TargetPriceCalculator isEn={isEn} />
      </div>
      <div className={cn(activeCalc !== "depreciation" && "hidden")}>
        <DepreciationCalculator isEn={isEn} />
      </div>
      <div className={cn(activeCalc !== "breakeven" && "hidden")}>
        <BreakEvenCalculator isEn={isEn} />
      </div>
    </section>
  );
}
