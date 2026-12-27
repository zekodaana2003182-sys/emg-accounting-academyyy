import type { TaxConfig } from "@/types/domain";

const rateFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

export default function TrainingTaxStatus({ taxConfig, isEn }: { taxConfig: TaxConfig; isEn: boolean }) {
  if (!taxConfig.enabled) return <>{isEn ? "Off" : "مطفأة"}</>;
  return <>{isEn ? "Enabled" : "مفعّلة"} (<bdi dir="ltr">{rateFormat.format(taxConfig.defaultRatePercent)}%</bdi>)</>;
}