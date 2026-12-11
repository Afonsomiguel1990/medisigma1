export const FCT_CONTRIBUTION_RATE = 0.00925;
export const FCT_MAX_MONTHS = 114;
export const FCT_MAX_YEARS = FCT_MAX_MONTHS / 12;
export const FCT_DEFAULT_YEARS = 5;
export const FCT_REQUESTS_THRESHOLD_EUR = 400_000;
export const FCT_REQUESTS_BELOW_THRESHOLD = 2;
export const FCT_REQUESTS_ABOVE_OR_EQUAL_THRESHOLD = 4;
export const FCT_HEARING_ADVANCE_DAYS = 10;
export const FCT_MAX_MESSAGE_LENGTH = 2500;
export const FCT_PORTAL_URL = "https://www.fundoscompensacao.pt";

// Datas em formato ISO (YYYY-MM-DD) centralizadas num único local para fácil atualização.
export const FCT_DEADLINES = {
  currentLawIso: "2026-12-31",
  proposedExtensionIso: "2027-09-30",
} as const;

export type FctSimulatorMode = "known" | "estimate";

export type FctKnownInputs = {
  mode: "known";
  knownBalanceEur: number;
  currentWorkers: number;
};

export type FctEstimateInputs = {
  mode: "estimate";
  eligibleWorkers: number;
  averageMonthlySalaryEur: number;
  contributionMonths: number;
  currentWorkers: number;
  hadPreviousReimbursements?: boolean;
};

export type FctSimulatorInputs = FctKnownInputs | FctEstimateInputs;

export type FctCalculationResult = {
  mode: FctSimulatorMode;
  amountEur: number;
  amountPerWorkerEur: number | null;
  currentWorkers: number;
  maxRequests: 2 | 4;
  isEstimate: boolean;
  clampedMonths: number;
  hadPreviousReimbursements: boolean;
};

export type FctDeadlineInfo = {
  activeDeadlineIso: string;
  activeDeadlineFormatted: string;
  hearingDeadlineIso: string;
  hearingDeadlineFormatted: string;
  daysRemaining: number;
  hearingDaysRemaining: number;
  isExtensionPhase: boolean;
  isHearingWindowPassed: boolean;
  isExpired: boolean;
};

const MS_PER_DAY = 86_400_000;

function roundCurrency(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.round(value * 100) / 100;
}

function parseIsoDateToUtcMs(iso: string): number {
  const [year, month, day] = iso.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}

function formatUtcMsToIso(utcMs: number): string {
  const date = new Date(utcMs);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatIsoDatePt(iso: string): string {
  const [year, month, day] = iso.split("-");
  if (!year || !month || !day) return iso;
  return `${day}/${month}/${year}`;
}

export function parseEuroInput(value: string | number): number {
  if (typeof value === "number") {
    return Number.isFinite(value) && value > 0 ? roundCurrency(value) : 0;
  }

  const cleaned = value.replace(/[\s\u00a0€]/g, "").trim();
  if (!cleaned) return 0;

  let normalized = cleaned;
  const lastComma = normalized.lastIndexOf(",");
  const lastDot = normalized.lastIndexOf(".");

  if (lastComma !== -1 && lastDot !== -1) {
    if (lastComma > lastDot) {
      normalized = normalized.replace(/\./g, "").replace(",", ".");
    } else {
      normalized = normalized.replace(/,/g, "");
    }
  } else if (lastComma !== -1) {
    const commaCount = (normalized.match(/,/g) || []).length;
    normalized = commaCount === 1 ? normalized.replace(",", ".") : normalized.replace(/,/g, "");
  } else if (lastDot !== -1) {
    const dotCount = (normalized.match(/\./g) || []).length;
    if (dotCount > 1) {
      normalized = normalized.replace(/\./g, "");
    }
  }

  if (!/^-?\d+(?:\.\d+)?$/.test(normalized)) return 0;
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return roundCurrency(parsed);
}

export function parseNonNegativeInt(value: string | number): number {
  if (typeof value === "number") {
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  }

  const cleaned = value.replace(/[\s\u00a0]/g, "").trim();
  if (!cleaned || !/^\d+$/.test(cleaned)) return 0;
  const parsed = Number(cleaned);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 0;
}

export function clampContributionMonths(months: number): number {
  if (!Number.isFinite(months) || months <= 0) return 0;
  return Math.min(FCT_MAX_MONTHS, Math.round(months));
}

export function yearsToContributionMonths(years: number): number {
  if (!Number.isFinite(years) || years <= 0) return 0;
  return clampContributionMonths(years * 12);
}

export function getMaxFctRequests(balanceEur: number): 2 | 4 {
  const safeBalance = Number.isFinite(balanceEur) && balanceEur > 0 ? balanceEur : 0;
  return safeBalance >= FCT_REQUESTS_THRESHOLD_EUR
    ? FCT_REQUESTS_ABOVE_OR_EQUAL_THRESHOLD
    : FCT_REQUESTS_BELOW_THRESHOLD;
}

export function calculateFct(inputs: FctSimulatorInputs): FctCalculationResult {
  const currentWorkers = parseNonNegativeInt(inputs.currentWorkers);

  if (inputs.mode === "known") {
    const amountEur = parseEuroInput(inputs.knownBalanceEur);
    const amountPerWorkerEur =
      currentWorkers > 0 ? roundCurrency(amountEur / currentWorkers) : null;

    return {
      mode: "known",
      amountEur,
      amountPerWorkerEur,
      currentWorkers,
      maxRequests: getMaxFctRequests(amountEur),
      isEstimate: false,
      clampedMonths: 0,
      hadPreviousReimbursements: false,
    };
  }

  const eligibleWorkers = parseNonNegativeInt(inputs.eligibleWorkers);
  const salaryEur = parseEuroInput(inputs.averageMonthlySalaryEur);
  const clampedMonths = clampContributionMonths(inputs.contributionMonths);
  const rawEstimate = eligibleWorkers * salaryEur * FCT_CONTRIBUTION_RATE * clampedMonths;
  const amountEur = roundCurrency(rawEstimate);
  const amountPerWorkerEur =
    currentWorkers > 0 ? roundCurrency(amountEur / currentWorkers) : null;

  return {
    mode: "estimate",
    amountEur,
    amountPerWorkerEur,
    currentWorkers,
    maxRequests: getMaxFctRequests(amountEur),
    isEstimate: true,
    clampedMonths,
    hadPreviousReimbursements: Boolean(inputs.hadPreviousReimbursements),
  };
}

export function getFctDeadlineInfo(referenceDate: Date | string = new Date()): FctDeadlineInfo {
  const todayUtcMs =
    typeof referenceDate === "string"
      ? parseIsoDateToUtcMs(referenceDate)
      : Date.UTC(
          referenceDate.getFullYear(),
          referenceDate.getMonth(),
          referenceDate.getDate(),
        );

  const currentLawMs = parseIsoDateToUtcMs(FCT_DEADLINES.currentLawIso);
  const extensionMs = parseIsoDateToUtcMs(FCT_DEADLINES.proposedExtensionIso);

  const isExtensionPhase = todayUtcMs > currentLawMs;
  const activeDeadlineMs = isExtensionPhase ? extensionMs : currentLawMs;
  const activeDeadlineIso = isExtensionPhase
    ? FCT_DEADLINES.proposedExtensionIso
    : FCT_DEADLINES.currentLawIso;

  const hearingDeadlineMs = activeDeadlineMs - FCT_HEARING_ADVANCE_DAYS * MS_PER_DAY;
  const hearingDeadlineIso = formatUtcMsToIso(hearingDeadlineMs);

  const rawDaysRemaining = Math.round((activeDeadlineMs - todayUtcMs) / MS_PER_DAY);
  const rawHearingDaysRemaining = Math.round((hearingDeadlineMs - todayUtcMs) / MS_PER_DAY);

  return {
    activeDeadlineIso,
    activeDeadlineFormatted: formatIsoDatePt(activeDeadlineIso),
    hearingDeadlineIso,
    hearingDeadlineFormatted: formatIsoDatePt(hearingDeadlineIso),
    daysRemaining: Math.max(0, rawDaysRemaining),
    hearingDaysRemaining: Math.max(0, rawHearingDaysRemaining),
    isExtensionPhase,
    isHearingWindowPassed: todayUtcMs > hearingDeadlineMs,
    isExpired: todayUtcMs > activeDeadlineMs,
  };
}

export function formatEurPt(value: number): string {
  const safe = roundCurrency(value);
  const [intPart, decPart] = safe.toFixed(2).split(".");
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${grouped},${decPart} €`;
}

export function formatYearsPt(months: number): string {
  const safeMonths = clampContributionMonths(months);
  const years = safeMonths / 12;
  const formatted = Number.isInteger(years)
    ? String(years)
    : years.toFixed(1).replace(".", ",");
  const unit = years === 1 ? "ano" : "anos";
  return `${formatted} ${unit} (${safeMonths} ${safeMonths === 1 ? "mês" : "meses"})`;
}

export function buildFctContactMessage(params: {
  inputs: FctSimulatorInputs;
  result: FctCalculationResult;
  deadline: FctDeadlineInfo;
  clientMessage?: string;
}): string {
  const { inputs, result, deadline, clientMessage } = params;
  const lines: string[] = [
    "Pedido enviado a partir do Simulador do Fundo de Compensação do Trabalho (FCT).",
    "",
  ];

  if (inputs.mode === "known") {
    lines.push("Modo: Saldo conhecido (portal FCT)");
    lines.push(`Saldo indicado: ${formatEurPt(result.amountEur)}`);
  } else {
    lines.push("Modo: Estimativa de saldo máximo");
    lines.push(`Trabalhadores abrangidos (10/2013 a 03/2023): ${parseNonNegativeInt(inputs.eligibleWorkers)}`);
    lines.push(`Salário base médio mensal: ${formatEurPt(parseEuroInput(inputs.averageMonthlySalaryEur))}`);
    lines.push(`Tempo médio de descontos: ${formatYearsPt(result.clampedMonths)}`);
    lines.push(
      `Reembolsos anteriores pedidos ao FCT: ${result.hadPreviousReimbursements ? "Sim (saldo real será menor)" : "Não assinalado"}`,
    );
    lines.push(`Valor máximo estimado: ${formatEurPt(result.amountEur)} (confirmar saldo real em ${FCT_PORTAL_URL})`);
  }

  lines.push(`Trabalhadores atuais: ${result.currentWorkers}`);
  lines.push(
    `Valor disponível por trabalhador atual: ${
      result.amountPerWorkerEur !== null ? formatEurPt(result.amountPerWorkerEur) : "Não calculado (sem trabalhadores indicados)"
    }`,
  );
  lines.push(
    `Prazo de referência: ${deadline.activeDeadlineFormatted} (${deadline.daysRemaining} ${
      deadline.daysRemaining === 1 ? "dia restante" : "dias restantes"
    }${deadline.isExtensionPhase ? ", se o prolongamento for publicado em lei" : ""})`,
  );
  lines.push(`Data limite de comunicação aos trabalhadores (10 dias antes): ${deadline.hearingDeadlineFormatted}`);
  lines.push(`Número de pedidos permitido na lei atual: até ${result.maxRequests} pedidos`);

  const summary = lines.join("\n");
  const trimmedNote = (clientMessage ?? "").trim();

  if (!trimmedNote) {
    return summary.length <= FCT_MAX_MESSAGE_LENGTH
      ? summary
      : `${summary.slice(0, FCT_MAX_MESSAGE_LENGTH - 3)}...`;
  }

  const prefix = "\n\nMensagem do cliente: ";
  const full = `${summary}${prefix}${trimmedNote}`;
  if (full.length <= FCT_MAX_MESSAGE_LENGTH) {
    return full;
  }

  const remainingForNote = FCT_MAX_MESSAGE_LENGTH - summary.length - prefix.length - 3;
  if (remainingForNote > 0) {
    return `${summary}${prefix}${trimmedNote.slice(0, remainingForNote)}...`;
  }

  return `${summary.slice(0, FCT_MAX_MESSAGE_LENGTH - 3)}...`;
}
