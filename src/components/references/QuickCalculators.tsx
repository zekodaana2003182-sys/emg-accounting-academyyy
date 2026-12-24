import { useState, type ReactNode } from "react";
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

function parseNum(value: string): number {
  const parsed = Number(value.replace(/,/g, "").trim());
  return Number.isFinite(parsed) ? parsed : 0;
}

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
        />
        {suffix ? (
          <span className="num-tabular flex shrink-0 items-center rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-2.5 text-[11px] font-bold text-[var(--emg-muted)]">
            {suffix}
          </span>
        ) : null}
      </span>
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

function CalcCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-[var(--emg-border)] bg-white p-4">
      <h3 className="text-sm font-bold text-[var(--emg-ink)]">{title}</h3>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

function VatCalculator({ isEn }: { isEn: boolean }) {
  const [amount, setAmount] = useState("10000");
  const [rate, setRate] = useState("14");
  const [inclusive, setInclusive] = useState(false);

  const value = parseNum(amount);
  const rateValue = parseNum(rate);
  const net = inclusive ? value / (1 + rateValue / 100) : value;
  const vat = inclusive ? value - net : (value * rateValue) / 100;
  const gross = inclusive ? value : value + vat;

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
      <div>
        <ResultRow label={isEn ? "Net (before VAT)" : "الصافي قبل الضريبة"} value={money(net)} />
        <ResultRow label={isEn ? "VAT amount" : "قيمة الضريبة"} value={money(vat)} />
        <ResultRow label={isEn ? "Gross (with VAT)" : "الإجمالي بالضريبة"} value={money(gross)} strong />
      </div>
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
  const margin = priceValue > 0 ? (profit / priceValue) * 100 : 0;
  const markup = costValue > 0 ? (profit / costValue) * 100 : 0;

  return (
    <CalcCard title={isEn ? "Margin vs Markup" : "حاسبة هامش الربح مقابل الإضافة على التكلفة"}>
      <div className="grid grid-cols-2 gap-2">
        <Field label={isEn ? "Cost" : "التكلفة"} value={cost} onChange={setCost} suffix="EGP" />
        <Field label={isEn ? "Selling price" : "سعر البيع"} value={price} onChange={setPrice} suffix="EGP" />
      </div>
      <div>
        <ResultRow label={isEn ? "Profit" : "الربح"} value={money(profit)} />
        <ResultRow label={isEn ? "Margin (profit ÷ price)" : "هامش الربح (الربح ÷ سعر البيع)"} value={`${percentFmt.format(margin)}%`} strong />
        <ResultRow label={isEn ? "Markup (profit ÷ cost)" : "الإضافة (الربح ÷ التكلفة)"} value={`${percentFmt.format(markup)}%`} strong />
      </div>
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
  const targetPrice =
    targetMode === "margin"
      ? targetValue >= 100
        ? 0
        : targetCostValue / (1 - targetValue / 100)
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
      <div>
        <ResultRow label={isEn ? "Required selling price" : "سعر البيع المطلوب"} value={money(targetPrice)} strong />
      </div>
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
  const salvageValue = Math.min(parseNum(salvage), costValue);
  const lifeValue = Math.max(parseNum(life), 0);
  const depreciable = Math.max(costValue - salvageValue, 0);
  const annual = lifeValue > 0 ? depreciable / lifeValue : 0;
  const monthly = annual / 12;
  const accumulated = Math.min(annual * Math.max(parseNum(elapsed), 0), depreciable);
  const bookValue = costValue - accumulated;

  return (
    <CalcCard title={isEn ? "Straight-line depreciation (SLN)" : "حاسبة الإهلاك — القسط الثابت"}>
      <div className="grid grid-cols-2 gap-2">
        <Field label={isEn ? "Asset cost" : "تكلفة الأصل"} value={cost} onChange={setCost} suffix="EGP" />
        <Field label={isEn ? "Salvage value" : "القيمة التخريدية"} value={salvage} onChange={setSalvage} suffix="EGP" />
        <Field label={isEn ? "Useful life (years)" : "العمر الإنتاجي (سنوات)"} value={life} onChange={setLife} suffix={isEn ? "yrs" : "سنة"} />
        <Field label={isEn ? "Years elapsed" : "سنوات منقضية"} value={elapsed} onChange={setElapsed} suffix={isEn ? "yrs" : "سنة"} />
      </div>
      <div>
        <ResultRow label={isEn ? "Depreciable amount (cost − salvage)" : "القيمة القابلة للإهلاك (التكلفة − التخريدية)"} value={money(depreciable)} />
        <ResultRow label={isEn ? "Annual depreciation" : "القسط السنوي"} value={money(annual)} strong />
        <ResultRow label={isEn ? "Monthly depreciation" : "القسط الشهري"} value={money(monthly)} />
        <ResultRow label={isEn ? "Accumulated depreciation" : "مجمع الإهلاك حتى الآن"} value={money(accumulated)} />
        <ResultRow label={isEn ? "Book value (NBV)" : "الرصيد الدفتري (NBV)"} value={money(bookValue)} strong />
      </div>
    </CalcCard>
  );
}

function BreakEvenCalculator({ isEn }: { isEn: boolean }) {
  const [fixed, setFixed] = useState("60000");
  const [price, setPrice] = useState("250");
  const [variable, setVariable] = useState("150");

  const fixedValue = parseNum(fixed);
  const priceValue = parseNum(price);
  const variableValue = parseNum(variable);
  const contribution = priceValue - variableValue;
  const contributionRatio = priceValue > 0 ? (contribution / priceValue) * 100 : 0;
  const breakEvenUnits = contribution > 0 ? Math.ceil(fixedValue / contribution) : 0;
  const breakEvenValue = breakEvenUnits * priceValue;

  return (
    <CalcCard title={isEn ? "Break-even point" : "حاسبة نقطة التعادل"}>
      <div className="grid grid-cols-3 gap-2">
        <Field label={isEn ? "Fixed costs" : "التكاليف الثابتة"} value={fixed} onChange={setFixed} suffix="EGP" />
        <Field label={isEn ? "Price / unit" : "سعر الوحدة"} value={price} onChange={setPrice} suffix="EGP" />
        <Field label={isEn ? "Variable / unit" : "متغير الوحدة"} value={variable} onChange={setVariable} suffix="EGP" />
      </div>
      {contribution <= 0 ? (
        <p className="rounded-lg border border-[var(--emg-danger)] bg-[#FDECEC] px-3 py-2 text-[11px] font-semibold leading-relaxed text-[#B42E2A]">
          {isEn
            ? "Contribution margin is zero or negative: the price must exceed the variable cost per unit first."
            : "هامش المساهمة صفر أو سالب: لازم سعر الوحدة يكون أكبر من تكلفتها المتغيرة الأول."}
        </p>
      ) : (
        <div>
          <ResultRow label={isEn ? "Contribution margin / unit" : "هامش مساهمة الوحدة"} value={money(contribution)} />
          <ResultRow label={isEn ? "Contribution ratio" : "نسبة هامش المساهمة"} value={`${percentFmt.format(contributionRatio)}%`} />
          <ResultRow label={isEn ? "Break-even units" : "نقطة التعادل بالوحدات"} value={money(breakEvenUnits)} strong />
          <ResultRow label={isEn ? "Break-even value" : "نقطة التعادل بالقيمة"} value={money(breakEvenValue)} strong />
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

export default function QuickCalculators({ api }: { api: AppApi }) {
  const { isEn } = api;
  const [activeCalc, setActiveCalc] = useState<CalcId>("vat");

  return (
    <section className="space-y-3">
      <h2 className="flex items-center gap-2 text-base font-bold text-[var(--emg-ink)]">
        <Calculator size={17} aria-hidden="true" className="text-[var(--emg-brand)]" />
        {isEn ? "Quick calculators" : "الحاسبات السريعة"}
      </h2>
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
        <VatCalculator isEn={isEn} />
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
