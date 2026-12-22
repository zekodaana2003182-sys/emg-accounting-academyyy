import assert from "node:assert/strict";
import { createServer } from "vite";

const storage = new Map();
globalThis.window = { localStorage: {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, String(value)),
  removeItem: (key) => storage.delete(key),
} };
const server = await createServer({ logLevel: "silent", optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true }, appType: "custom" });
const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const display = (n) => new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Math.abs(round(n)));

function independentlyCalculate(model, p) {
  switch (model) {
    case "profit_credit_sale": return [p.sale - p.cost - p.expense, -p.expense];
    case "profit_collection": return [-p.expense, p.collection];
    case "discount_tax": { const net = p.qty * p.price * (1 - p.discount / 100); return [net, net * (1 + p.tax / 100)]; }
    case "gross_net": { const net = p.gross / (1 + p.tax / 100); return [net, net - p.cost]; }
    case "equation_swap": return [p.assets, p.liabilities, p.assets - p.liabilities];
    case "equation_accrual": return [p.assets - p.payment, p.liabilities - p.payment + p.expense, p.assets - p.liabilities - p.expense];
    case "sales_return": case "reverse_entry": case "issued_check": case "purchase_return": case "pay_accrual": return [p.amount];
    case "three_way": return [p.received * p.price, (p.ordered - p.received) * p.price];
    case "recognition_accrual": return [0, p.expense];
    case "compound_sale": return [p.cash, p.sale - p.cash, p.sale];
    case "subledger_difference": return [p.control - p.first - p.second];
    case "imprest_settlement": return [p.admin, p.utilities, p.advance - p.admin - p.utilities, p.advance];
    case "cash_shortage": return [p.book - p.actual];
    case "bank_reconciliation": {
      const book = p.book - p.fee + p.direct;
      assert.equal(round(book), round(p.statement - p.outstanding + p.transit), "bank reconciliation sides");
      return [book];
    }
    case "bounced_check": return [p.amount, p.fee];
    case "customer_discount": return [p.debt * p.rate / 100, p.debt * (1 - p.rate / 100), p.debt];
    case "fifo": {
      const firstUnits = Math.min(p.q1, p.sold);
      const cogs = firstUnits * p.p1 + (p.sold - firstUnits) * p.p2;
      return [cogs, p.q1 * p.p1 + p.q2 * p.p2 - cogs];
    }
    case "perpetual_sale": return [p.sale, p.cost];
    case "unearned_revenue": {
      const used = p.total * p.elapsed / p.periods;
      return [used, p.total - used];
    }
    case "prepaid_unearned": {
      const earned = p.revenueTotal * p.elapsed / p.periods;
      const used = p.total * p.elapsed / p.periods;
      return [earned, p.revenueTotal - earned, used, p.total - used];
    }
    case "depreciation": { const annual = (p.cost - p.salvage) / p.years; return [annual, annual / 12, p.cost - annual]; }
    case "allowance_depreciation": { const target = p.receivables * p.rate / 100; return [(p.cost - p.salvage) / p.years, target, target - p.opening, p.receivables - target]; }
    case "disposal_gain": { const nbv = p.cost - p.accumulated; return [nbv, p.proceeds - nbv]; }
    case "closing_loss": { const retained = p.retained - (p.expenses - p.revenue); return [retained, p.capital + retained]; }
    case "income_statement": { const sales = p.sales - p.returns; const gross = sales - p.cogs; return [sales, gross, gross - p.expenses]; }
    case "balance_sheet": return [p.cash + p.otherAssets - p.liabilities - p.capital];
    case "cash_flow": return [-p.loss + p.depreciation + p.inventoryDecrease - p.arIncrease];
    case "ratios": return [p.currentAssets / p.currentLiabilities, p.grossProfit / p.sales * 100];
    case "concept": return [];
    default: throw new Error(`Untested accounting model: ${model}`);
  }
}

function checkBalanced(lines, where) {
  assert.ok(lines.length >= 2, `${where}: entry has lines`);
  const total = (side) => lines.filter((line) => line.side === side).reduce((sum, line) => sum + Math.round(line.amount * 100), 0);
  assert.ok(lines.every((line) => line.account && Number.isFinite(line.amount) && line.amount > 0), `${where}: positive entry amounts`);
  assert.ok(total("debit") > 0, `${where}: debit exists`);
  assert.equal(total("debit"), total("credit"), `${where}: debits equal credits`);
}

function checkLine(lines, side, prefix, amount, where) {
  const found = lines.find((line) => line.side === side && line.account.startsWith(prefix));
  assert.ok(found, `${where}: missing ${side} ${prefix}`);
  assert.equal(round(found.amount), round(amount), `${where}: amount for ${prefix}`);
}

function checkCorrectJournal(audit, correctId, where) {
  if (!audit.journalOptions) return;
  const groups = audit.journalOptions[correctId];
  const p = audit.inputs;
  const line = (group, side, account, amount) => checkLine(groups[group], side, account, amount, where);
  switch (audit.model) {
    case "sales_return": line(0, "debit", "4020", p.amount); line(0, "credit", "1030", p.amount); break;
    case "compound_sale": line(0, "debit", "1010", p.cash); line(0, "debit", "1030", p.sale - p.cash); line(0, "credit", "4010", p.sale); break;
    case "reverse_entry": line(0, "debit", "1020", p.amount); line(0, "credit", "1050", p.amount); line(1, "credit", "1020", p.amount); assert.notEqual(groups[1][0].account.slice(0, 4), "1050"); break;
    case "imprest_settlement": line(0, "debit", "5060", p.admin); line(0, "debit", "5040", p.utilities); line(0, "debit", "1010", p.advance - p.admin - p.utilities); line(0, "credit", "1011", p.advance); break;
    case "cash_shortage": line(0, "debit", "مصروف عجز", p.book - p.actual); line(0, "credit", "1010", p.book - p.actual); break;
    case "bounced_check": line(0, "debit", "1030", p.amount); line(0, "credit", "1035", p.amount); line(1, "debit", "5060", p.fee); line(1, "credit", "1020", p.fee); break;
    case "issued_check": line(0, "debit", "2015", p.amount); line(0, "credit", "1020", p.amount); break;
    case "customer_discount": line(0, "debit", "1020", p.debt * (1 - p.rate / 100)); line(0, "debit", "4030", p.debt * p.rate / 100); line(0, "credit", "1030", p.debt); break;
    case "purchase_return": line(0, "debit", "2010", p.amount); line(0, "credit", "1040", p.amount); break;
    case "perpetual_sale": line(0, "debit", "1030", p.sale); line(0, "credit", "4010", p.sale); line(1, "debit", "5010", p.cost); line(1, "credit", "1040", p.cost); break;
    case "unearned_revenue": line(0, "debit", "إيراد مقدم", p.total * p.elapsed / p.periods); line(0, "credit", "4010", p.total * p.elapsed / p.periods); break;
    case "prepaid_unearned": line(0, "debit", "إيراد مقدم", p.revenueTotal * p.elapsed / p.periods); line(0, "credit", "4010", p.revenueTotal * p.elapsed / p.periods); line(1, "debit", "مصروف التأمين", p.total * p.elapsed / p.periods); line(1, "credit", "تأمين مدفوع", p.total * p.elapsed / p.periods); break;
    case "pay_accrual": line(0, "debit", "2020", p.amount); line(0, "credit", "1020", p.amount); break;
    case "allowance_depreciation": { const amount = p.receivables * p.rate / 100 - p.opening; const annual = (p.cost - p.salvage) / p.years; line(0, "debit", "5050", annual); line(0, "credit", "1060", annual); line(1, "debit", "مصروف ديون", amount); line(1, "credit", "مخصص ديون", amount); break; }
    case "disposal_gain": line(0, "debit", "1020", p.proceeds); line(0, "debit", "1060", p.accumulated); line(0, "credit", "1050", p.cost); line(0, "credit", "أرباح استبعاد", p.proceeds - p.cost + p.accumulated); break;
    default: throw new Error(`${where}: journal model not independently checked: ${audit.model}`);
  }
}

const legacyFixtures = {
  ctx_l0_pc_credit_sale: [[27000 - 18000 - 1500, 1500], []],
  ctx_l0_pc_unpaid_expense: [[2500, 15000], []],
  ctx_l0_dm_discount_vat: [[4 * 2500 * 0.9, 4 * 2500 * 0.9 * 1.14], []],
  ctx_l0_dm_gross_to_net_margin: [[5700 / 1.14, 5700 / 1.14 - 3500], []],
  ctx_l1_eq_asset_swap: [[500000, 150000, 500000 - 150000], []],
  ctx_l1_eq_pay_debt_and_accrue: [[300000 - 30000, 100000 - 30000 + 10000, 200000 - 10000], []],
  ctx_l1_dc_return_entry: [[4000], ["4020", "1030"]],
  ctx_l1_dc_bank_and_depreciation: [[], ["2010", "1060", "مدين", "دائن"]],
  ctx_l1_coa_3way_match: [[8 * 3000, 2 * 3000], []],
  ctx_l1_coa_classification: [[], ["1035", "2020", "5015"]],
  ctx_l1_pr_matching_accrual: [[0, 8000], []],
  ctx_l1_pr_entity_materiality: [[60, 15000], ["مصروف", "مسحوبات"]],
  ctx_l2_je_compound_sale: [[24000, 60000 - 24000, 60000], []],
  ctx_l2_je_reversal: [[4500], ["عكسي", "صحيح"]],
  ctx_l2_tb_subledger_diff: [[52000 - 30000 - 17000], []],
  ctx_l2_tb_error_not_caught: [[0, 9000], ["متوازن", "الإيرادات", "العملاء"]],
  ctx_l2_cash_imprest_settle: [[1100, 650, 4000 - 1100 - 650, 4000], []],
  ctx_l2_cash_count_short: [[18400 - 18150], []],
  ctx_l2_br_two_sides: [[120000 - 300 + 2600, 300, 2600], []],
  ctx_l2_br_timing_trap: [[], ["لا يُعمل", "يُطرح", "البنك"]],
  ctx_l2_chk_bounced: [[15000, 150], ["1030", "1035", "1020"]],
  ctx_l2_chk_np_clear: [[20000], ["2015", "1020"]],
  ctx_l2_ar_cash_discount: [[50000 * 0.97, 50000 * 0.03, 50000], []],
  ctx_l2_ap_purchase_return: [[16000], ["2010", "1040"]],
  ctx_l2_inv_fifo_cogs: [[4 * 10000 + 11000, 5 * 11000], []],
  ctx_l2_inv_perpetual_sale: [[9000, 6200], ["1030", "4010", "5010", "1040"]],
  ctx_l2_adj_unearned_rev: [[12000 / 3, 12000 * 2 / 3], []],
  ctx_l2_adj_pay_accrued: [[3000], ["2020", "1020"]],
  ctx_l2_dep_salvage_nbv: [[(54000 - 6000) / 4, (54000 - 6000) / 4 / 12, 54000 - (54000 - 6000) / 4], []],
  ctx_l2_dep_disposal_gain: [[13500 - (20000 - 8000), 13500, 8000, 20000], []],
  ctx_l3_cl_which_accounts: [[], ["الإيرادات", "المصروفات", "الأصول", "الخصوم", "الحقوق"]],
  ctx_l3_cl_net_loss_equity: [[40000 - (125000 - 110000), 500000 + 40000 - (125000 - 110000)], []],
  ctx_l3_fs_gross_vs_net: [[215000 - 15000, 215000 - 15000 - 130000, 215000 - 15000 - 130000 - 45000], []],
  ctx_l3_fs_bs_link: [[100000 + 250000 - 120000 - 200000, 350000, 120000, 200000], []],
  ctx_l3_cf_indirect: [[-10000 + 4000 + 5000 - 3000], ["سالب"]],
  ctx_l3_ratios_liq_margin: [[180000 / 90000, 35000 / 100000 * 100], []],
};

function checkLegacyJournals(label, where) {
  if (where.includes("ctx_l1_dc_return_entry")) {
    const segments = label.split("/");
    const lines = segments.map((segment) => {
      const amounts = [...segment.matchAll(/[\d,]+\.\d{2}/g)];
      const value = amounts.at(-1)?.[0];
      return { side: segment.includes("مدين") ? "debit" : "credit", amount: Number(value?.replace(/,/g, "")), account: "legacy" };
    });
    checkBalanced(lines, where);
    return 1;
  }
  const pattern = /\b(Dr|Cr)\s+(?:(?!\b(?:Dr|Cr)\b).)*?\(([\d,]+(?:\.\d+)?)\)/g;
  const tokens = [...label.matchAll(pattern)].map((match) => ({ side: match[1] === "Dr" ? "debit" : "credit", amount: Number(match[2].replace(/,/g, "")), account: "legacy" }));
  if (!tokens.length) return 0;
  const groups = [];
  let current = [];
  for (const token of tokens) {
    if (token.side === "debit" && current.some((line) => line.side === "credit")) { groups.push(current); current = []; }
    current.push(token);
  }
  if (current.length) groups.push(current);
  for (const group of groups) checkBalanced(group, where);
  return groups.length;
}

try {
  const { ALL_AVAILABLE_LESSONS } = await server.ssrLoadModule("/src/data/curriculumIndex.ts");
  const picker = await server.ssrLoadModule("/src/utils/questionPicker.ts");
  const { formatEntries, roundMoney } = await server.ssrLoadModule("/src/data/questionBankGenerators.ts");
  const factories = await server.ssrLoadModule("/src/data/questionBankL2L3.ts");
  const { recordSkillAttempt } = await server.ssrLoadModule("/src/engine/masteryEngine.ts");
  const { createInitialState } = await server.ssrLoadModule("/src/services/dataRepository.ts");
  const { getLessonUnlock } = await server.ssrLoadModule("/src/utils/lessonUnlock.ts");
  assert.equal(ALL_AVAILABLE_LESSONS.length, 18);
  assert.equal(Object.keys(legacyFixtures).length, 36);
  assert.equal(roundMoney(1.005), 1.01);
  assert.equal(roundMoney(-1.005), -1.01);
  assert.equal(roundMoney(10000.005), 10000.01);
  const counts = [];
  let generated = 0, simulated = 0, journals = 0, legacyJournals = 0;

  for (const lesson of ALL_AVAILABLE_LESSONS) {
    assert.equal(lesson.soloTasks.length, 2, lesson.id);
    const slotCounts = [];
    for (let slot = 0; slot < 2; slot++) {
      const task = lesson.soloTasks[slot];
      const variants = picker.getQuestionVariants(lesson, slot);
      const where = `${lesson.id}/${task.contextId}`;
      assert.ok(variants.length >= 5, `${where}: original plus at least four new variants`);
      assert.equal(variants[0].id, "0", where);
      assert.equal(variants[0].scenarioAr, task.scenarioAr, `${where}: original scenario preserved`);
      assert.equal(new Set(variants.map((q) => q.id)).size, variants.length, `${where}: unique IDs`);
      assert.equal(new Set(variants.map((q) => q.scenarioAr.trim().replace(/\s+/g, " "))).size, variants.length, `${where}: distinct scenarios`);
      slotCounts.push(variants.length);
      for (const question of variants) {
        assert.equal(question.type, "mcq", `${where}/${question.id}: supported type`);
        const correct = question.options.filter((option) => option.isCorrect);
        assert.equal(correct.length, 1, `${where}/${question.id}: one correct answer`);
        assert.equal(new Set(question.options.map((option) => option.id)).size, question.options.length, `${where}/${question.id}: unique option IDs`);
        assert.equal(new Set(question.options.map((option) => option.labelAr.trim().replace(/\s+/g, " "))).size, question.options.length, `${where}/${question.id}: unique labels`);
        assert.ok(question.verificationLines.length && question.verificationLines.every((line) => line.trim()), `${where}/${question.id}: explanation`);
        if (question.id === "0") {
          const fixture = legacyFixtures[task.contextId];
          assert.ok(fixture, `${where}: original independently reviewed`);
          for (const value of fixture[0]) assert.ok(correct[0].labelAr.includes(display(value)), `${where}: original expected ${display(value)}`);
          for (const text of fixture[1]) assert.ok(correct[0].labelAr.includes(text), `${where}: original expected ${text}`);
          for (const option of question.options) legacyJournals += checkLegacyJournals(option.labelAr, `${where}/legacy/${option.id}`);
          continue;
        }
        generated++;
        assert.equal(question.options.length, 4, `${where}/${question.id}: four choices`);
        assert.ok(question.options.filter((option) => !option.isCorrect).every((option) => option.customNoteAr?.trim()), `${where}/${question.id}: each distractor explained`);
        const audit = question.audit;
        assert.ok(audit, `${where}/${question.id}: arithmetic audit data`);
        const expected = independentlyCalculate(audit.model, audit.inputs).map(round);
        assert.deepEqual(audit.result.map(round), expected, `${where}/${question.id}: independently calculated answer`);
        if (audit.optionValues) {
          assert.deepEqual(audit.optionValues[correct[0].id].map(round), expected, `${where}/${question.id}: correct option values`);
          assert.equal(new Set(Object.values(audit.optionValues).map((values) => JSON.stringify(values.map(round)))).size, 4, `${where}/${question.id}: no numerically duplicated options`);
          for (const value of expected) assert.ok(correct[0].labelAr.includes(display(value)), `${where}/${question.id}: displayed result ${display(value)}`);
        }
        for (const [optionId, entries] of Object.entries(audit.journalOptions ?? {})) {
          assert.equal(question.options.find((option) => option.id === optionId)?.labelAr, formatEntries(entries), `${where}/${question.id}: printed entry matches data`);
          for (const lines of entries) { checkBalanced(lines, `${where}/${question.id}/${optionId}`); journals++; }
        }
        for (const lines of audit.supportingEntries ?? []) { checkBalanced(lines, `${where}/${question.id}/support`); journals++; }
        checkCorrectJournal(audit, correct[0].id, `${where}/${question.id}`);
      }

      storage.clear();
      let lastId = null, lastScenario = null, progress;
      const visited = new Set();
      for (let attempt = 0; attempt < 20; attempt++) {
        const picked = picker.pickQuestion(lesson, slot).question;
        assert.notEqual(picked.id, lastId, `${where}: consecutive ID repeated`);
        assert.notEqual(picked.scenarioAr, lastScenario, `${where}: consecutive scenario repeated`);
        assert.equal(new Set(picked.options.map((option) => option.labelAr.trim().replace(/\s+/g, " "))).size, picked.options.length, `${where}: duplicate shuffled option`);
        const wrong = picked.options.find((option) => !option.isCorrect);
        const correct = picked.options.find((option) => option.isCorrect);
        assert.equal(picker.checkMcqAnswer(picked, wrong.id), false);
        assert.equal(picker.checkMcqAnswer(picked, correct.id), true);
        progress = recordSkillAttempt(progress, { skillId: lesson.skillId, titleAr: lesson.skillTitleAr, titleEn: lesson.skillTitleEn }, { contextId: task.contextId, correct: false, usedHint: false, usedGuidedSolution: false, revealedAnswer: false, feedback: "خطأ تجريبي", nowISO: new Date().toISOString() }).updated;
        assert.equal(progress.demonstratedContextIds.length, 0, `${where}: wrong attempt cannot grant mastery`);
        visited.add(picked.id); lastId = picked.id; lastScenario = picked.scenarioAr; simulated++;
      }
      assert.equal(progress.attempts.length, 20);
      assert.equal(visited.size, variants.length, `${where}: every variant appears within the simulated cycles`);
    }
    counts.push([lesson.id, ...slotCounts, slotCounts[0] + slotCounts[1]]);
  }

  for (const track of ["absolute_beginner", "rusty_grad"]) {
    const state = createInitialState(); state.startingTrack = track;
    const sequence = track === "rusty_grad" ? ALL_AVAILABLE_LESSONS.filter((lesson) => lesson.level > 0) : ALL_AVAILABLE_LESSONS;
    for (let i = 0; i < sequence.length; i++) {
      assert.equal(getLessonUnlock(sequence[i].id, state).unlocked, true, `${track}: current lesson`);
      for (let next = i + 1; next < sequence.length; next++) assert.equal(getLessonUnlock(sequence[next].id, state).unlocked, false, `${track}: locked future lesson`);
      const lesson = sequence[i];
      state.skillProgress[lesson.skillId] = { skillId: lesson.skillId, titleAr: lesson.skillTitleAr, titleEn: lesson.skillTitleEn, status: "demonstrated_competence", demonstratedContextIds: lesson.soloTasks.map((task) => task.contextId), attempts: [] };
    }
    if (track === "rusty_grad") for (const lesson of ALL_AVAILABLE_LESSONS.filter((item) => item.level === 0)) assert.equal(getLessonUnlock(lesson.id, createInitialStateForRefresher(createInitialState)).unlocked, true);
  }
  storage.clear();
  const firstLesson = ALL_AVAILABLE_LESSONS[0];
  const historyKey = `${firstLesson.id}:${firstLesson.soloTasks[0].contextId}`;
  storage.set(picker.QUESTION_VARIANTS_STORAGE_KEY, JSON.stringify({ [historyKey]: { seen: ["0", "assert-A"], lastId: "assert-A", attempts: 2 } }));
  const migrated = picker.pickQuestion(firstLesson, 0);
  assert.ok(migrated.question.id !== "assert-A" && migrated.attempt === 3, "old variant history remains compatible");
  assert.notEqual(picker.pickQuestion(firstLesson, 0).question.id, migrated.question.id, "rotation continues after old history");
  const edgeCases = [
    factories.makeFifoQuestion(0, 4, 100, 6, 100, 5),
    factories.makeBankReconciliationQuestion(0, 10000, 100, 100, 1000, 1000),
    factories.makeDepreciationQuestion(0, 12000, 0, 4),
    factories.makeRatiosQuestion(0, 100, 100, 100, 50),
    factories.makeAllowanceQuestion(0, 10000, 5, 0, 12000, 0, 4),
  ];
  for (const question of edgeCases) {
    assert.equal(new Set(question.options.map((option) => option.labelAr)).size, 4, `${question.id}: edge-case choices remain distinct`);
    assert.deepEqual(question.audit.result.map(round), independentlyCalculate(question.audit.model, question.audit.inputs).map(round), `${question.id}: edge-case answer`);
    for (const entries of Object.values(question.audit.journalOptions ?? {})) for (const lines of entries) checkBalanced(lines, `${question.id}: edge-case entry`);
    checkCorrectJournal(question.audit, question.options.find((option) => option.isCorrect).id, `${question.id}: edge-case correct entry`);
  }
  console.log("lesson_id | slot_1 | slot_2 | total");
  for (const row of counts) console.log(row.join(" | "));
  console.log(`PASS: ${generated} authored variants; ${simulated} wrong attempts; ${journals} generated and ${legacyJournals} legacy journal entries balanced.`);
} finally {
  await server.close();
}

function createInitialStateForRefresher(createInitialState) {
  const state = createInitialState(); state.startingTrack = "rusty_grad"; return state;
}