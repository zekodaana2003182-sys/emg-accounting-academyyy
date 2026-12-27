import { Printer } from "lucide-react";
import { openPortfolioPrint } from "@/services/portfolioService";
import type { AppApi } from "@/types/ui";

export default function PortfolioExportButton({ api }: { api: AppApi }) {
  return <button type="button" data-testid="portfolio-export" className="emg-btn emg-btn-secondary min-h-11" onClick={() => {
    if (!openPortfolioPrint(api.state)) api.showToast("تعذّر فتح نافذة الطباعة. اسمح بالنوافذ المنبثقة للموقع وجرّب تاني.", "info");
  }}><Printer size={16} aria-hidden="true" />صدّر ملف إنجازي (PDF)</button>;
}