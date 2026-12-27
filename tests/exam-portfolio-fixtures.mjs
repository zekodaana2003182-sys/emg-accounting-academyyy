export async function examPortfolioFixtures(server) {
  const repository = await server.ssrLoadModule("/src/services/dataRepository.ts");
  const { ALL_AVAILABLE_LESSONS: lessons } = await server.ssrLoadModule("/src/data/curriculumIndex.ts");
  const { SIMULATOR_TASKS } = await server.ssrLoadModule("/src/data/simulatorTasksPart1.ts");
  const { SIMULATOR_TASKS_PART2 } = await server.ssrLoadModule("/src/data/simulatorTasksPart2.ts");
  const { resolveSimulatorAccounts, expectedLinesForStep } = await server.ssrLoadModule("/src/engine/simulatorGrader.ts");
  const { postJournalEntry } = await server.ssrLoadModule("/src/engine/accountingEngine.ts");
  const { recordSkillAttempt } = await server.ssrLoadModule("/src/engine/masteryEngine.ts");
  const tasks = [...SIMULATOR_TASKS, ...SIMULATOR_TASKS_PART2];
  const now = new Date().toISOString();
  const initial = repository.createInitialState(now);
  Object.assign(initial, { onboardingCompleted: true, learnerName: "متعلّم اختبار ZeroSum", startingTrack: "absolute_beginner", reducedMotion: true });
  const trained = structuredClone(initial);
  const accounts = resolveSimulatorAccounts([], false);
  const sim = { started: true, startedAt: now, taxSnapshot: { enabled: false, ratePercent: 14, treatment: "standard" }, activatedReservedCodes: [], entries: [], closedPeriods: [], nextEntrySeq: 1, taskProgress: {}, task15Decisions: {}, task17MatchedIds: [], badgeEarned: false };
  trained.simulatorState = sim;
  for (const task of tasks.slice(0, 3)) for (const step of task.steps) {
    const lines = expectedLinesForStep(step, false).map((line, index) => ({ id: `fixture-${task.id}-${index}`, accountCode: line.accountCode, debitMinor: line.debitMinor, creditMinor: line.creditMinor, lineMemo: "", ...(line.partyType ? { partyType: line.partyType } : {}), ...(line.partyName ? { partyName: line.partyName } : {}) }));
    const draft = { id: `fixture-${task.id}-${step.stepId}`, entryNumber: "SIM-DRAFT", dateISO: step.dateISO, description: `محاكي EMG Trading — ${step.titleAr}`, status: "draft", lines, idempotencyKey: `fixture-${step.stepId}`, totalDebitMinor: lines.reduce((sum, line) => sum + line.debitMinor, 0), totalCreditMinor: lines.reduce((sum, line) => sum + line.creditMinor, 0), taxEnabledSnapshot: false, taxRateSnapshot: 14, taxTreatmentSnapshot: "none", periodKey: step.dateISO.slice(0, 7), createdAt: now, updatedAt: now, sourceModule: "simulator" };
    const result = postJournalEntry({ draft, existingEntries: sim.entries, allAccounts: accounts, taxConfig: { enabled: false, defaultRatePercent: 14, defaultTreatment: "standard", lastUpdatedAt: now }, closedPeriods: [], nextSeq: sim.nextEntrySeq, applyTaxSnapshot: false, nowISO: now });
    if (!result.ok) throw new Error(`Invalid simulator fixture: ${task.id} ${JSON.stringify(result)}`);
    sim.entries.unshift(result.entry);
    sim.nextEntrySeq++;
    sim.taskProgress[task.id] = { taskId: task.id, stepId: step.stepId, attemptsCount: 1, usedHint: false, completed: true, completedAt: now, accuracy: "first-try-clean" };
  }
  for (const lesson of lessons.slice(0, 4)) {
    let progress;
    for (const task of lesson.soloTasks.slice(0, 2)) progress = recordSkillAttempt(progress, { skillId: lesson.skillId, titleAr: lesson.skillTitleAr, titleEn: lesson.skillTitleEn }, { contextId: task.contextId, type: task.type, correct: true, usedHint: false, usedGuidedSolution: false, revealedAnswer: false, feedback: "إجابة تدريبية صحيحة", nowISO: now }).updated;
    trained.skillProgress[lesson.skillId] = progress;
    trained.completedLessonIds.push(lesson.id);
  }
  const main = structuredClone(sim.entries.at(-1));
  Object.assign(main, { id: "fixture-main-capital", idempotencyKey: "opening-capital-EMG", entryNumber: "MAIN-001", sourceModule: "manual", description: "رأس مال مستقل في الدفتر العام", totalDebitMinor: 5000000, totalCreditMinor: 5000000 });
  main.lines = [{ id: "main-d", accountCode: "1010", debitMinor: 5000000, creditMinor: 0, lineMemo: "" }, { id: "main-c", accountCode: "3010", debitMinor: 0, creditMinor: 5000000, lineMemo: "" }];
  trained.journalEntries = [main];
  const today = now.slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const daily = { days: { [yesterday]: { minutes: 120, lessons: 2, reviews: 1, exam: 0 }, [today]: { minutes: 65, lessons: 2, reviews: 2, exam: 1 } }, streak: 2, lastDay: today };
  const history = { [`${lessons[0].id}:${lessons[0].soloTasks[0].contextId}`]: { seen: ["0"], lastId: "0", attempts: 2 } };
  const skips = { [lessons[2].id]: { date: now, testedLessonId: lessons[1].id, score: 5, total: 5, passed: true } };
  const mistakes = [{ id: "fixture-mistake", dedupKey: "fixture-entry", source: "review", category: "entry", titleAr: "مراجعة قيد", wrongChoiceText: "جانب مقلوب", correctAnswerText: "مدين الصندوق ودائن رأس المال", explanationAr: "الأصل يزيد مدينًا", lessonId: lessons[0].id, count: 2, lastWrongAt: now, resolved: false }];
  const auxiliary = { emg_interview_checked_v1: ["basics_1"], emg_workplace_checklists_v1: { fixtureTemplate: [0, 1] }, emg_career_checklist_v1: { fixtureCareer: [0, 2] }, emg_question_variants_v1: history, emg_skipped_unlocks_v1: skips, emg_mistakes_log_v1: mistakes, emg_daily_v1: daily };
  const serializableState = state => JSON.parse(JSON.stringify(repository.normalizeAppState(state)));
  return { initial: serializableState(initial), trained: serializableState(trained), lessons, tasks, accounts, daily, auxiliary };
}