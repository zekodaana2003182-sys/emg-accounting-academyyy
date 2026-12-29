import CodeText from "@/components/common/CodeText";
import ZeroSumLogo from "@/components/common/ZeroSumLogo";
import { COMPANY_CONFIG } from "@/config/emgConfig";
import { formatDateDDMMYYYY, todayISODate } from "@/utils/money";

/* ==========================================================================
   Shared print header for ledger / trial-balance reports.
   Hidden on screen; shown by the scoped @media print rules in tokens.css.
   ========================================================================== */

interface PrintReportHeaderProps {
  titleAr: string;
  titleEn: string;
  isEn: boolean;
  verificationAr?: string;
  verificationEn?: string;
  isBalanced?: boolean;
}

export default function PrintReportHeader({
  titleAr,
  titleEn,
  isEn,
  verificationAr,
  verificationEn,
  isBalanced,
}: PrintReportHeaderProps) {
  const verification =
    isEn ? verificationEn ?? "" : verificationAr ?? "";
  const balanced = isBalanced !== false;

  return (
    <div className="print-header hidden print:block">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          borderBottom: "2px solid #0F2A26",
          paddingBottom: "8px",
          marginBottom: "10px",
        }}
      >
        <ZeroSumLogo variant="mono" size="md" />
        <div style={{ textAlign: "left" }}>
          <p style={{ fontWeight: 700, fontSize: "13px", margin: 0 }}>
            {COMPANY_CONFIG.name}
          </p>
          <p style={{ fontSize: "11px", color: "#333333", margin: 0 }}>
            {COMPANY_CONFIG.subtitle}
          </p>
          <p style={{ fontSize: "11px", color: "#333333", margin: 0 }}>
            {COMPANY_CONFIG.countryAr} · <CodeText code={COMPANY_CONFIG.baseCurrency} />
          </p>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "8px",
          marginBottom: "8px",
        }}
      >
        <div>
          <h2 style={{ fontSize: "15px", fontWeight: 700, margin: 0 }}>
            {isEn ? titleEn : titleAr}
          </h2>
          <p style={{ fontSize: "11px", color: "#333333", margin: 0 }}>
            {formatDateDDMMYYYY(todayISODate())}
          </p>
        </div>
        {verification ? (
          <span
            style={{
              border: `1px solid ${balanced ? "#146C43" : "#B42E2A"}`,
              color: balanced ? "#146C43" : "#B42E2A",
              padding: "2px 8px",
              borderRadius: "999px",
              fontSize: "11px",
              fontWeight: 700,
              whiteSpace: "nowrap",
            }}
          >
            {verification}
          </span>
        ) : null}
      </div>
    </div>
  );
}
