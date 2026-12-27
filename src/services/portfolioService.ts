import regularFont from "@/assets/fonts/ibm-plex-sans-arabic-regular.ttf?inline";
import boldFont from "@/assets/fonts/ibm-plex-sans-arabic-bold.ttf?inline";
import printStyles from "@/styles/portfolio-print.css?inline";
import { ALL_AVAILABLE_LESSONS } from "@/data/curriculumIndex";
import { SIMULATOR_TASKS } from "@/data/simulatorTasksPart1";
import { SIMULATOR_TASKS_PART2 } from "@/data/simulatorTasksPart2";
import { computeTrialBalance4Col } from "@/engine/accountingEngine";
import { computeBalanceSheet, computeIncomeStatement } from "@/engine/financialStatements";
import { resolveSimulatorAccounts } from "@/engine/simulatorGrader";
import { isLessonMastered } from "@/utils/lessonUnlock";
import { examDateLabel, latestExamResult } from "@/utils/examResults";
import { readDaily, type DailyData } from "@/utils/dailyProgress";
import { formatMoneyMinor } from "@/utils/money";
import type { AppStateV1 } from "@/types/domain";
import type { JournalEntry } from "@/types/accounting";
import type { StatementLineItem } from "@/types/statements";

export const PORTFOLIO_TASKS = [...SIMULATOR_TASKS, ...SIMULATOR_TASKS_PART2].sort((a, b) => a.order - b.order);

export function simulatorEntryTaskId(entry: JournalEntry, state: AppStateV1): string | null {
  const sim = state.simulatorState;
  if (!sim) return null;
  if ([sim.task16ErrorEntryId, sim.task16ReversedEntryId, sim.task16CorrectionEntryId].some(id => id && id === entry.id)) return "sim_t16";
  if (entry.idempotencyKey.startsWith("sim-t17-") || ["BNK-FEE-01", "BNK-DEP-01"].includes(entry.referenceDoc ?? "")) return "sim_t17";
  if (entry.sourceModule === "closing") return "sim_t18";
  // Existing simulator entries store their originating step in the description,
  // not a taskId field. Resolve that existing link without changing any entries.
  return PORTFOLIO_TASKS.find(task => task.steps.some(step => entry.description.includes(`محاكي EMG Trading — ${step.titleAr}`) || Boolean(entry.referenceDoc && [step.document.refAr, step.document.refEn].includes(entry.referenceDoc))))?.id ?? null;
}

export function buildPortfolioData(state: AppStateV1, daily: DailyData, createdAt = new Date().toISOString()) {
  const sim = state.simulatorState;
  const simulatorEntries = (sim?.entries ?? []).filter(entry => entry.status === "posted");
  const mainEntries = (state.journalEntries ?? []).filter(entry => entry.status === "posted");
  const useSimulator = Boolean(sim?.started || simulatorEntries.length);
  // Keep the two real ledgers separate: merging them would double opening
  // capital and make the printed financial reports disagree with the simulator.
  const entries = [...(useSimulator ? simulatorEntries : mainEntries)].sort((a, b) => a.dateISO.localeCompare(b.dateISO) || a.entryNumber.localeCompare(b.entryNumber, "en", { numeric: true }));
  const accounts = resolveSimulatorAccounts(state.customAccounts ?? [], sim?.taxSnapshot.enabled ?? state.taxConfig.enabled);
  const taskRows = PORTFOLIO_TASKS.map(task => ({ id: task.id, order: task.order, title: task.titleAr, completed: Boolean(sim?.taskProgress[task.id]?.completed), postedCount: simulatorEntries.filter(entry => simulatorEntryTaskId(entry, state) === task.id).length }));
  const reportDate = useSimulator ? PORTFOLIO_TASKS.at(-1)!.dateISO : entries.at(-1)?.dateISO ?? createdAt.slice(0, 10);
  const completedIds = new Set(state.completedLessonIds ?? []);
  const minutes = Object.values(daily.days ?? {}).reduce((sum, day) => sum + day.minutes, 0);
  return {
    learnerName: state.learnerName.trim() || "متعلّم ZeroSum",
    createdAt,
    filename: `zerosum-portfolio-${createdAt.slice(0, 10)}`,
    badgeEarned: Boolean(sim?.badgeEarned),
    completedTasks: taskRows.filter(task => task.completed).length,
    totalTasks: PORTFOLIO_TASKS.length,
    masteredLessons: ALL_AVAILABLE_LESSONS.filter(lesson => isLessonMastered(lesson, state)).length,
    completedLessons: ALL_AVAILABLE_LESSONS.filter(lesson => completedIds.has(lesson.id)).length,
    totalLessons: ALL_AVAILABLE_LESSONS.length,
    trainingMinutes: minutes,
    trainingHours: minutes / 60,
    lastExam: latestExamResult(state.examResults),
    mainPostedCount: mainEntries.length,
    simulatorPostedCount: simulatorEntries.length,
    sourceLabel: useSimulator ? "محاكي الشركة" : "الدفتر العام",
    reportDate,
    taskRows,
    entries,
    trialBalance: computeTrialBalance4Col(accounts, entries, undefined, { includeZero: false }),
    balanceSheet: computeBalanceSheet(reportDate, accounts, entries),
    incomeStatement: computeIncomeStatement("ALL", accounts, entries),
  };
}

export type PortfolioData = ReturnType<typeof buildPortfolioData>;
export const portfolioEscape = (value: unknown): string => String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const money = (minor: number) => `<bdi dir="ltr">${portfolioEscape(formatMoneyMinor(minor, { showCurrency: false }))}</bdi>`;
const number = (value: number) => `<bdi dir="ltr">${portfolioEscape(value)}</bdi>`;
const ratio = (value: number, total: number) => `<bdi dir="ltr">${portfolioEscape(value)} / ${portfolioEscape(total)}</bdi>`;
const metric = (title: string, value: string) => `<div class="metric"><span>${title}</span><strong>${value}</strong></div>`;
const foot = `<p class="footer-note">ملف إنجاز تدريبي محلي من ZeroSum، وليس شهادة اعتماد مهني. جميع المبالغ بالجنيه المصري، والبيانات من النسخة المحلية وقت التصدير.</p>`;

function summaryHtml(data: PortfolioData): string {
  const lastExam = data.lastExam ? `<bdi dir="ltr">${Math.round(data.lastExam.percent)}%</bdi> ${data.lastExam.passed ? "ناجح" : "راسب"} — <bdi dir="ltr">${examDateLabel(data.lastExam.date)}</bdi>` : "لسه مفيش امتحان مسجل";
  return `<h2>ملخص إنجازي</h2><p class="learner">${portfolioEscape(data.learnerName)}</p><p class="muted"><bdi dir="ltr">${examDateLabel(data.createdAt)}</bdi></p>
    ${data.badgeEarned ? '<p class="badge">وسام إتمام محاكي الشركة</p>' : ""}
    <div class="summary">${metric("مهام المحاكي المكتملة", ratio(data.completedTasks, data.totalTasks))}${metric("دروس متقنة", ratio(data.masteredLessons, data.totalLessons))}${metric("ساعات التدريب الفعلية", `<bdi dir="ltr">${data.trainingHours.toFixed(2)}</bdi>`)}${metric("آخر امتحان", lastExam)}</div>
    <p>دروس مكتملة: ${ratio(data.completedLessons, data.totalLessons)}. دقائق التدريب المسجلة: ${number(data.trainingMinutes)}.</p>
    <p>قيود المحاكي المرحّلة: ${number(data.simulatorPostedCount)}. قيود الدفتر العام المرحّلة: ${number(data.mainPostedCount)}.</p>
    <p class="note">مصدر التقارير المالية: ${portfolioEscape(data.sourceLabel)}. دفتر المحاكي والدفتر العام منفصلان ولا يتم جمع أرصدتهما أو تكرار رأس المال بينهما.</p>`;
}

function statementTable(title: string, lines: StatementLineItem[]): string {
  return `<div class="financial-section"><h3>${title}</h3><table><thead><tr><th>البند</th><th>المبلغ</th></tr></thead><tbody>${lines.map(line => `<tr class="${line.isTotal ? "total" : line.isSubtotal ? "subtotal" : ""}"><td>${portfolioEscape(line.labelAr)}</td><td class="money">${money(line.isNegative ? -Math.abs(line.amountMinor) : line.amountMinor)}</td></tr>`).join("")}</tbody></table></div>`;
}

export function buildPortfolioHtml(data: PortfolioData): string {
  const cover = `<section class="page cover" data-section="cover"><div class="brand">ZeroSum</div><h1>ملف إنجاز — ZeroSum</h1><p class="learner">${portfolioEscape(data.learnerName)}</p><p class="muted"><bdi dir="ltr">${examDateLabel(data.createdAt)}</bdi></p>${data.badgeEarned ? '<p class="badge">وسام إتمام محاكي الشركة</p>' : ""}<p class="muted">رحلة تعلّم وتطبيق في المحاسبة</p>${foot}</section>`;
  const summary = `<section class="page" data-section="summary">${summaryHtml(data)}${data.completedTasks === 0 ? '<p class="note" data-testid="portfolio-empty">لسه مفيش مهام مكتملة</p>' : ""}${foot}</section>`;
  const tasks = `<section class="page" data-section="tasks"><h2>مهام محاكي الشركة</h2><p class="muted">${number(data.completedTasks)} من ${number(data.totalTasks)} مهمة مكتملة، بنفس ترتيب المحاكي.</p><table><thead><tr><th>الرقم</th><th>العنوان</th><th>الحالة</th><th>القيود المرحّلة</th></tr></thead><tbody>${data.taskRows.map(task => `<tr data-task-id="${portfolioEscape(task.id)}"><td>${number(task.order)}</td><td>${portfolioEscape(task.title)}</td><td class="${task.completed ? "status-complete" : "muted"}">${task.completed ? "مكتملة" : "لم تكتمل"}</td><td>${number(task.postedCount)}</td></tr>`).join("")}</tbody></table>${foot}</section>`;
  const journal = `<section class="page" data-section="journal"><h2>القيود المرحّلة</h2><p class="muted">المصدر: ${portfolioEscape(data.sourceLabel)}. يعرض أول 30 قيدًا بالتاريخ؛ المسودات لا تدخل التقارير.</p><table><thead><tr><th>رقم القيد</th><th>التاريخ</th><th>البيان</th><th>مدين</th><th>دائن</th></tr></thead><tbody>${data.entries.slice(0, 30).map(entry => `<tr><td><bdi dir="ltr">${portfolioEscape(entry.entryNumber)}</bdi></td><td><bdi dir="ltr">${portfolioEscape(entry.dateISO)}</bdi></td><td>${portfolioEscape(entry.description)}</td><td class="money">${money(entry.totalDebitMinor)}</td><td class="money">${money(entry.totalCreditMinor)}</td></tr>`).join("")}</tbody></table>${data.entries.length > 30 ? `<p class="note">وفيه ${number(data.entries.length - 30)} قيد كمان في الدفتر</p>` : ""}${foot}</section>`;
  const trial = `<section class="page" data-section="trial-balance"><h2>ميزان المراجعة النهائي</h2><p class="muted">أرصدة الحسابات من ${portfolioEscape(data.sourceLabel)}.</p><table><thead><tr><th>الحساب</th><th>مدين</th><th>دائن</th></tr></thead><tbody>${data.trialBalance.rows.map(row => `<tr><td><bdi dir="ltr">${portfolioEscape(row.accountCode)}</bdi> ${portfolioEscape(row.accountNameAr)}</td><td class="money">${money(row.endingDebitMinor)}</td><td class="money">${money(row.endingCreditMinor)}</td></tr>`).join("")}<tr class="total"><td>الإجمالي</td><td class="money">${money(data.trialBalance.balancesDebitMinor)}</td><td class="money">${money(data.trialBalance.balancesCreditMinor)}</td></tr></tbody></table><p class="note">فرق الأرصدة: ${money(data.trialBalance.balancesDiffMinor)}. ${data.trialBalance.isFullyBalanced ? "ميزان المراجعة متوازن." : "توجد فروق تحتاج مراجعة داخل الدفتر."}</p>${foot}</section>`;
  const statements = `<section class="page" data-section="statements"><h2>القوائم المالية</h2><p class="muted">المصدر: ${portfolioEscape(data.sourceLabel)}. المركز المالي في <bdi dir="ltr">${portfolioEscape(data.reportDate)}</bdi>، وقائمة الدخل تشمل الفترة المتاحة دون قيود الإقفال المكررة.</p>${statementTable("قائمة المركز المالي", data.balanceSheet.lines)}${statementTable("قائمة الدخل", data.incomeStatement.lines)}<p class="note">فرق المركز المالي: ${money(data.balanceSheet.balanceSheetDiffMinor)}.</p>${foot}</section>`;
  const pages = data.completedTasks === 0 ? summary : cover + summary + tasks + journal + trial + statements;
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${portfolioEscape(data.filename)}</title><style>@font-face{font-family:"IBM Plex Sans Arabic";font-style:normal;font-weight:400;src:url("${regularFont}") format("truetype");font-display:block}@font-face{font-family:"IBM Plex Sans Arabic";font-style:normal;font-weight:700;src:url("${boldFont}") format("truetype");font-display:block}${printStyles}</style></head><body><div class="toolbar"><span>اختار «حفظ بتنسيق PDF» من نافذة الطباعة. البيانات والخط مضمّنان محليًا.</span><button type="button" onclick="window.print()">طباعة / حفظ PDF</button></div><main>${pages}</main><script>window.addEventListener("load",function(){document.fonts.ready.then(function(){window.setTimeout(function(){window.focus();window.print();},250);});},{once:true});</script></body></html>`;
}

export function openPortfolioPrint(state: AppStateV1): boolean {
  const popup = window.open("", "_blank");
  if (!popup) return false;
  try {
    const html = buildPortfolioHtml(buildPortfolioData(state, readDaily()));
    popup.document.open();
    popup.document.write(html);
    popup.document.close();
    popup.opener = null;
    return true;
  } catch { popup.close(); return false; }
}