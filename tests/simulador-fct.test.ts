import test from "node:test";
import assert from "node:assert/strict";
import {
  buildFctContactMessage,
  calculateFct,
  clampContributionMonths,
  FCT_MAX_MESSAGE_LENGTH,
  FCT_MAX_MONTHS,
  formatEurPt,
  getFctDeadlineInfo,
  getMaxFctRequests,
  parseEuroInput,
  yearsToContributionMonths,
} from "../src/lib/simulador-fct";

test("calculates maximum FCT estimate accurately for the reference scenario", () => {
  const result = calculateFct({
    mode: "estimate",
    eligibleWorkers: 5,
    averageMonthlySalaryEur: 900,
    contributionMonths: 60,
    currentWorkers: 10,
  });

  assert.equal(result.amountEur, 2497.5);
  assert.equal(formatEurPt(result.amountEur), "2.497,50 €");
  assert.equal(result.amountPerWorkerEur, 249.75);
  assert.equal(result.clampedMonths, 60);
  assert.equal(result.maxRequests, 2);
  assert.equal(result.isEstimate, true);
});

test("clamps contribution months to the legal maximum of 114 months", () => {
  assert.equal(clampContributionMonths(114), 114);
  assert.equal(clampContributionMonths(150), FCT_MAX_MONTHS);
  assert.equal(yearsToContributionMonths(12), FCT_MAX_MONTHS);
  assert.equal(yearsToContributionMonths(9.5), 114);

  const capped = calculateFct({
    mode: "estimate",
    eligibleWorkers: 4,
    averageMonthlySalaryEur: 1000,
    contributionMonths: 200,
    currentWorkers: 4,
  });
  const exact = calculateFct({
    mode: "estimate",
    eligibleWorkers: 4,
    averageMonthlySalaryEur: 1000,
    contributionMonths: 114,
    currentWorkers: 4,
  });

  assert.equal(capped.clampedMonths, 114);
  assert.equal(capped.amountEur, exact.amountEur);
});

test("handles zero, negative and invalid inputs safely", () => {
  assert.equal(parseEuroInput(""), 0);
  assert.equal(parseEuroInput("-500,25"), 0);
  assert.equal(parseEuroInput("abc"), 0);
  assert.equal(parseEuroInput("1.250,50"), 1250.5);
  assert.equal(parseEuroInput("900,5"), 900.5);
  assert.equal(parseEuroInput("2500.75"), 2500.75);

  const invalidEstimate = calculateFct({
    mode: "estimate",
    eligibleWorkers: -5,
    averageMonthlySalaryEur: Number.NaN,
    contributionMonths: -12,
    currentWorkers: 0,
  });
  assert.equal(invalidEstimate.amountEur, 0);
  assert.equal(invalidEstimate.amountPerWorkerEur, null);
  assert.equal(invalidEstimate.clampedMonths, 0);
  assert.equal(invalidEstimate.maxRequests, 2);

  const zeroKnown = calculateFct({
    mode: "known",
    knownBalanceEur: -100,
    currentWorkers: -3,
  });
  assert.equal(zeroKnown.amountEur, 0);
  assert.equal(zeroKnown.currentWorkers, 0);
  assert.equal(zeroKnown.amountPerWorkerEur, null);
});

test("determines allowed request count below and at/above 400.000 euros", () => {
  assert.equal(getMaxFctRequests(0), 2);
  assert.equal(getMaxFctRequests(399_999.99), 2);
  assert.equal(getMaxFctRequests(400_000), 4);
  assert.equal(getMaxFctRequests(750_000), 4);

  const highBalance = calculateFct({
    mode: "known",
    knownBalanceEur: 400_000,
    currentWorkers: 100,
  });
  assert.equal(highBalance.maxRequests, 4);
  assert.equal(highBalance.amountPerWorkerEur, 4000);
});

test("computes deadline countdown, 10-day worker communication date, and post-2026 extension", () => {
  const dec11 = getFctDeadlineInfo("2026-12-11");
  assert.equal(dec11.activeDeadlineIso, "2026-12-31");
  assert.equal(dec11.activeDeadlineFormatted, "31/12/2026");
  assert.equal(dec11.hearingDeadlineIso, "2026-12-21");
  assert.equal(dec11.hearingDeadlineFormatted, "21/12/2026");
  assert.equal(dec11.daysRemaining, 20);
  assert.equal(dec11.hearingDaysRemaining, 10);
  assert.equal(dec11.isExtensionPhase, false);
  assert.equal(dec11.isHearingWindowPassed, false);
  assert.equal(dec11.isExpired, false);

  const dec22 = getFctDeadlineInfo("2026-12-22");
  assert.equal(dec22.activeDeadlineIso, "2026-12-31");
  assert.equal(dec22.isHearingWindowPassed, true);
  assert.equal(dec22.hearingDaysRemaining, 0);

  const dec31 = getFctDeadlineInfo("2026-12-31");
  assert.equal(dec31.activeDeadlineIso, "2026-12-31");
  assert.equal(dec31.daysRemaining, 0);
  assert.equal(dec31.isExtensionPhase, false);
  assert.equal(dec31.isExpired, false);

  const jan1 = getFctDeadlineInfo("2027-01-01");
  assert.equal(jan1.activeDeadlineIso, "2027-09-30");
  assert.equal(jan1.activeDeadlineFormatted, "30/09/2027");
  assert.equal(jan1.hearingDeadlineIso, "2027-09-20");
  assert.equal(jan1.hearingDeadlineFormatted, "20/09/2027");
  assert.equal(jan1.daysRemaining, 272);
  assert.equal(jan1.isExtensionPhase, true);
  assert.equal(jan1.isExpired, false);

  const afterExtension = getFctDeadlineInfo("2027-10-05");
  assert.equal(afterExtension.isExtensionPhase, true);
  assert.equal(afterExtension.isExpired, true);
  assert.equal(afterExtension.daysRemaining, 0);
});

test("keeps contact message summary under 2500 characters even with huge inputs", () => {
  const inputs = {
    mode: "estimate" as const,
    eligibleWorkers: 999_999,
    averageMonthlySalaryEur: 999_999.99,
    contributionMonths: 114,
    currentWorkers: 999_999,
    hadPreviousReimbursements: true,
  };
  const result = calculateFct(inputs);
  const deadline = getFctDeadlineInfo("2026-12-11");
  const message = buildFctContactMessage({
    inputs,
    result,
    deadline,
    clientMessage: "Queremos formar toda a equipa em segurança no trabalho. ".repeat(100),
  });

  assert.ok(message.length <= FCT_MAX_MESSAGE_LENGTH, `length was ${message.length}`);
  assert.ok(message.includes("Estimativa de saldo máximo"));
  assert.ok(message.includes("31/12/2026"));
  assert.ok(message.includes("21/12/2026"));
  assert.ok(message.includes("até 4 pedidos"));
  assert.ok(!message.includes("\u2014") && !message.includes("\u2013"));
});
