import { useState } from "react";
import { AlertTriangle, ChevronDown, FileText } from "lucide-react";
import { EXPLAINED_DOCUMENTS } from "@/data/documentsLibrary";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   DocumentsLibrary — مكتبة المستندات المشروحة
   Visual simplified models of the 10 most common Egyptian company
   documents: what it is, who issues it, mandatory fields, when/where it
   is recorded, and the classic beginner mistake when reviewing it.
   ========================================================================== */

const OPEN_KEY = "zerosum_docs_open_v1";

export default function DocumentsLibrary({ api }: { api: AppApi }) {
  const { isEn } = api;
  const [openId, setOpenId] = useState<string | null>(() => {
    try {
      const stored = window.localStorage.getItem(OPEN_KEY);
      return stored && EXPLAINED_DOCUMENTS.some((doc) => doc.id === stored)
        ? stored
        : null;
    } catch {
      return null;
    }
  });

  const toggleDoc = (id: string) => {
    setOpenId((previous) => {
      const next = previous === id ? null : id;
      try {
        if (next) window.localStorage.setItem(OPEN_KEY, next);
        else window.localStorage.removeItem(OPEN_KEY);
      } catch {
        // Storage unavailable — collapse still works for this session.
      }
      return next;
    });
  };

  return (
    <section className="space-y-3">
      <h2 className="flex items-center gap-2 text-base font-bold text-[var(--emg-ink)]">
        <FileText size={17} aria-hidden="true" className="text-[var(--emg-brand)]" />
        {isEn ? "Explained documents library" : "مكتبة المستندات المشروحة"}
      </h2>
      <div className="space-y-2">
        {EXPLAINED_DOCUMENTS.map((doc) => {
          const open = openId === doc.id;
          return (
            <article key={doc.id} className="overflow-hidden rounded-2xl border border-[var(--emg-border)] bg-white">
              <button
                type="button"
                onClick={() => toggleDoc(doc.id)}
                aria-expanded={open}
                className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-start transition hover:bg-[var(--emg-surface-alt)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-bold leading-snug text-[var(--emg-ink)]">
                    {doc.titleAr}
                  </span>
                  <span className="mt-0.5 block text-[10px] leading-relaxed text-[var(--emg-muted)]" dir="ltr">
                    {doc.titleEn}
                  </span>
                </span>
                <ChevronDown
                  size={18}
                  aria-hidden="true"
                  className={cn("shrink-0 text-[var(--emg-muted)] transition-transform", open ? "rotate-180" : "rotate-0")}
                />
              </button>

              <div className="accordion-body" data-open={open}>
                <div className="accordion-inner">
                  <div className="space-y-3 border-t border-[var(--emg-border)] p-4">
                    {/* Simplified visual model */}
                    <div className="rounded-xl border border-dashed border-[#047857]/40 bg-[#FAF9F6] p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[10px] font-bold text-[var(--emg-muted)]">
                          {isEn ? "Simplified model" : "نموذج مبسّط"}
                        </p>
                        <button
                          type="button"
                          data-testid="doc-copy"
                          onClick={async () => {
                            const text = `${doc.titleAr}\n${doc.sampleLinesAr.join("\n")}`;
                            try {
                              await navigator.clipboard.writeText(text);
                              api.showToast(isEn ? "Copied ✓" : "تم النسخ ✓", "success");
                            } catch {
                              api.showToast(isEn ? "Could not copy — select the text manually." : "تعذّر النسخ التلقائي — انسخ النص يدويًا.", "info");
                            }
                          }}
                          className="inline-flex min-h-8 items-center rounded-lg border border-[#047857]/40 bg-white px-2.5 text-[10px] font-bold text-[#047857] hover:bg-[#F2F7F6]"
                        >
                          {isEn ? "Copy model" : "نسخ النموذج"}
                        </button>
                      </div>
                      <div className="mt-1.5 space-y-1">
                        {doc.sampleLinesAr.map((line) => (
                          <p key={line} className="num-tabular rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold leading-relaxed text-[var(--emg-ink)]">
                            {line}
                          </p>
                        ))}
                      </div>
                    </div>

                    <div className="grid gap-2.5 lg:grid-cols-2">
                      <div>
                        <p className="emg-label">{isEn ? "What is it?" : "ما هو؟"}</p>
                        <p className="text-[11px] leading-relaxed text-[var(--emg-ink)]">{doc.whatAr}</p>
                      </div>
                      <div>
                        <p className="emg-label">{isEn ? "Who issues it?" : "مين بيطلّعه؟"}</p>
                        <p className="text-[11px] leading-relaxed text-[var(--emg-ink)]">{doc.issuedByAr}</p>
                      </div>
                    </div>

                    <div>
                      <p className="emg-label">{isEn ? "Mandatory fields" : "البيانات الإلزامية فيه"}</p>
                      <ul className="mt-1 flex flex-wrap gap-1">
                        {doc.mandatoryFieldsAr.map((field) => (
                          <li key={field} className="emg-badge">{field}</li>
                        ))}
                      </ul>
                    </div>

                    <p className="rounded-lg bg-[#F2F7F6] px-3 py-2 text-[11px] leading-relaxed text-[var(--emg-ink)]">
                      <span className="font-bold text-[#047857]">{isEn ? "When & where is it recorded? " : "بيتسجل إمتى وفين محاسبيًا؟ "}</span>
                      {doc.recordedWhenAr}
                    </p>

                    <p className="flex items-start gap-1.5 rounded-lg border border-[#f3c9c7] bg-[#FDECEC] px-3 py-2 text-[11px] leading-relaxed text-[var(--emg-ink)]">
                      <AlertTriangle size={13} aria-hidden="true" className="mt-0.5 shrink-0 text-[#B42E2A]" />
                      <span>
                        <span className="font-bold text-[#B42E2A]">{isEn ? "Classic beginner mistake: " : "أشهر خطأ للمبتدئ: "}</span>
                        {doc.beginnerMistakeAr}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
