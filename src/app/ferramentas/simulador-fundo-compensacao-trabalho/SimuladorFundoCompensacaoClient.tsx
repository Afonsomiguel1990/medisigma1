"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Euro,
  ExternalLink,
  Mail,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trackContactFormStart } from "@/lib/analytics/client";
import { CONTACT_SUCCESS_MESSAGE } from "@/lib/contact";
import { submitContactIntent, type SubmissionIntent } from "@/lib/leads/client-submission";
import {
  buildFctContactMessage,
  calculateFct,
  FCT_DEADLINES,
  FCT_DEFAULT_YEARS,
  FCT_MAX_MONTHS,
  FCT_MAX_YEARS,
  FCT_PORTAL_URL,
  formatEurPt,
  formatYearsPt,
  getFctDeadlineInfo,
  parseEuroInput,
  parseNonNegativeInt,
  yearsToContributionMonths,
  type FctDeadlineInfo,
  type FctSimulatorInputs,
  type FctSimulatorMode,
} from "@/lib/simulador-fct";
import { cn } from "@/lib/utils";
import { COPY } from "./copy";

const DEFAULT_FALLBACK_DEADLINE = getFctDeadlineInfo(FCT_DEADLINES.currentLawIso);

export default function SimuladorFundoCompensacaoClient() {
  const [mode, setMode] = useState<FctSimulatorMode>("estimate");
  const [knownBalanceRaw, setKnownBalanceRaw] = useState("");
  const [eligibleWorkersRaw, setEligibleWorkersRaw] = useState("");
  const [averageSalaryRaw, setAverageSalaryRaw] = useState("");
  const [contributionYears, setContributionYears] = useState<number>(FCT_DEFAULT_YEARS);
  const [currentWorkersRaw, setCurrentWorkersRaw] = useState("");
  const [hadPreviousReimbursements, setHadPreviousReimbursements] = useState(false);

  const [deadlineInfo, setDeadlineInfo] = useState<FctDeadlineInfo | null>(null);

  const [formStatus, setFormStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [formError, setFormError] = useState("");
  const submissionBusy = useRef(false);
  const formStarted = useRef(false);
  const submissionIntent = useRef<SubmissionIntent>({});
  const proposalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDeadlineInfo(getFctDeadlineInfo(new Date()));
  }, []);

  const contributionMonths = yearsToContributionMonths(contributionYears);

  const simulatorInputs = useMemo<FctSimulatorInputs>(() => {
    const currentWorkers = parseNonNegativeInt(currentWorkersRaw);
    if (mode === "known") {
      return {
        mode: "known",
        knownBalanceEur: parseEuroInput(knownBalanceRaw),
        currentWorkers,
      };
    }

    return {
      mode: "estimate",
      eligibleWorkers: parseNonNegativeInt(eligibleWorkersRaw),
      averageMonthlySalaryEur: parseEuroInput(averageSalaryRaw),
      contributionMonths,
      currentWorkers,
      hadPreviousReimbursements,
    };
  }, [
    mode,
    knownBalanceRaw,
    eligibleWorkersRaw,
    averageSalaryRaw,
    contributionMonths,
    currentWorkersRaw,
    hadPreviousReimbursements,
  ]);

  const result = useMemo(() => calculateFct(simulatorInputs), [simulatorInputs]);
  const activeDeadline = deadlineInfo ?? DEFAULT_FALLBACK_DEADLINE;
  const hasInput =
    result.amountEur > 0 || result.currentWorkers > 0 || hadPreviousReimbursements;

  const scrollToProposal = () => {
    proposalRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    const companyInput = document.getElementById("fct-empresa") as HTMLInputElement | null;
    if (companyInput) {
      window.setTimeout(() => companyInput.focus({ preventScroll: true }), 300);
    }
  };

  const handleProposalSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submissionBusy.current) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const read = (key: string) => formData.get(key)?.toString().trim() || "";

    const empresa = read("empresa");
    const nome = read("nome");
    const email = read("email");
    const telefone = read("telefone");
    const nif = read("nif").replace(/\s+/g, "");
    const clientMessage = read("mensagem");
    const confirmMail = formData.get("confirm_mail")?.toString() || "";

    if (!empresa || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError(COPY.proposalForm.errorRequired);
      setFormStatus("error");
      return;
    }

    if (nif && !/^[0-9]{9}$/.test(nif)) {
      setFormError(COPY.proposalForm.errorNif);
      setFormStatus("error");
      return;
    }

    submissionBusy.current = true;
    setFormStatus("loading");
    setFormError("");

    const currentDeadline = getFctDeadlineInfo(new Date());
    const mensagem = buildFctContactMessage({
      inputs: simulatorInputs,
      result,
      deadline: currentDeadline,
      clientMessage,
    });

    const payload: Record<string, unknown> = {
      empresa,
      nome,
      telefone,
      email,
      nif,
      servico: "Formação Certificada",
      service_key: "formacao-certificada",
      lead_kind: "service_request",
      mensagem,
      pagina: "Simulador Fundo de Compensação do Trabalho",
      fonte: "ferramentas/simulador-fundo-compensacao-trabalho",
      url: typeof window !== "undefined" ? window.location.href : "",
      confirm_mail: confirmMail,
    };

    if (result.currentWorkers >= 1 && result.currentWorkers <= 1_000_000) {
      payload.numero_trabalhadores = result.currentWorkers;
    }

    try {
      const receipt = await submitContactIntent(payload, submissionIntent.current);
      if (!receipt.saved) {
        throw new Error(COPY.proposalForm.errorFallback);
      }
      setFormStatus("success");
      form.reset();
      submissionIntent.current = {};
    } catch (error) {
      setFormError(
        error instanceof Error && error.message
          ? error.message
          : COPY.proposalForm.errorFallback,
      );
      setFormStatus("error");
    } finally {
      submissionBusy.current = false;
    }
  };

  return (
    <main className="min-h-screen overflow-x-clip bg-background">
      <nav
        aria-label="Navegação"
        className="container mx-auto max-w-6xl px-4 pt-6 text-sm text-gray-600 sm:px-6 md:px-8"
      >
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link href="/" className="hover:text-secondary hover:underline">
              {COPY.breadcrumb.home}
            </Link>
          </li>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <li>
            <Link
              href={COPY.nextSteps.guideHref}
              className="hover:text-secondary hover:underline"
            >
              {COPY.breadcrumb.blog}
            </Link>
          </li>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <li className="font-medium text-gray-900" aria-current="page">
            {COPY.breadcrumb.current}
          </li>
        </ol>
      </nav>

      <section className="relative mx-4 mb-6 mt-4 overflow-hidden rounded-3xl bg-white md:mx-8 md:mb-8">
        <div className="absolute inset-0 -z-10 [background:radial-gradient(125%_125%_at_50%_10%,var(--background)_40%,var(--secondary)_100%)]" />
        <div className="container mx-auto max-w-6xl px-5 py-9 sm:px-6 md:px-10 md:py-14">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-secondary/20 bg-white px-3 py-1 text-sm font-medium text-secondary">
            <ShieldCheck className="h-4 w-4" aria-hidden />
            {COPY.hero.badge}
          </div>
          <h1 className="max-w-4xl text-3xl font-bold leading-tight text-gray-900 md:text-4xl lg:text-5xl">
            {COPY.hero.title}
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-gray-700 md:text-lg">
            {COPY.hero.subtitle}
          </p>
        </div>
      </section>

      <section className="container mx-auto max-w-6xl px-4 pb-24 sm:px-6 md:px-8 lg:pb-16">
        {/* Mobile order: inputs, summary and proposal form, then supporting content.
            Desktop keeps inputs and supporting content on the left and the sticky summary on the right. */}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-8">
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <Card className="rounded-2xl border-secondary/15 bg-white shadow-sm">
              <CardHeader className="px-5 pb-0 pt-5 md:px-6">
                <h2 className="text-2xl font-bold leading-tight text-gray-900">
                  {COPY.form.title}
                </h2>
              </CardHeader>
              <CardContent className="space-y-6 px-5 py-5 md:px-6">
                <div
                  role="tablist"
                  aria-label="Modo de simulação do FCT"
                  className="grid grid-cols-1 gap-2 rounded-xl bg-accent/60 p-1.5 sm:grid-cols-2"
                >
                  <ModeTabButton
                    id="tab-known"
                    controls="panel-known"
                    active={mode === "known"}
                    onClick={() => setMode("known")}
                  >
                    {COPY.modes.known.label}
                  </ModeTabButton>
                  <ModeTabButton
                    id="tab-estimate"
                    controls="panel-estimate"
                    active={mode === "estimate"}
                    onClick={() => setMode("estimate")}
                  >
                    {COPY.modes.estimate.label}
                  </ModeTabButton>
                </div>

                <p className="text-sm leading-relaxed text-gray-600">
                  {mode === "known"
                    ? COPY.modes.known.description
                    : COPY.modes.estimate.description}
                </p>

                {mode === "known" ? (
                  <div
                    id="panel-known"
                    role="tabpanel"
                    aria-labelledby="tab-known"
                    className="space-y-5"
                  >
                    <div className="grid gap-4 sm:grid-cols-2">
                      <TextNumericField
                        id="knownBalance"
                        label={COPY.form.knownBalanceLabel}
                        hint={COPY.form.knownBalanceHint}
                        value={knownBalanceRaw}
                        onChange={setKnownBalanceRaw}
                        inputMode="decimal"
                        placeholder="Ex.: 2.497,50"
                        icon={<Euro className="h-4 w-4" aria-hidden />}
                      />
                      <TextNumericField
                        id="currentWorkersKnown"
                        label={COPY.form.currentWorkersLabel}
                        hint={COPY.form.currentWorkersHint}
                        value={currentWorkersRaw}
                        onChange={setCurrentWorkersRaw}
                        inputMode="numeric"
                        placeholder="Ex.: 10"
                        icon={<Users className="h-4 w-4" aria-hidden />}
                      />
                    </div>

                    <div className="rounded-xl border border-secondary/20 bg-secondary/5 p-4 text-sm text-gray-700">
                      <p>
                        Ainda não consultou o saldo? Entre no{" "}
                        <a
                          href={FCT_PORTAL_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-secondary underline underline-offset-2"
                        >
                          portal dos Fundos de Compensação
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                        </a>{" "}
                        com o NISS e a palavra-passe da Segurança Social Direta.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div
                    id="panel-estimate"
                    role="tabpanel"
                    aria-labelledby="tab-estimate"
                    className="space-y-5"
                  >
                    <div className="grid gap-4 sm:grid-cols-2">
                      <TextNumericField
                        id="eligibleWorkers"
                        label={COPY.form.eligibleWorkersLabel}
                        hint={COPY.form.eligibleWorkersHint}
                        value={eligibleWorkersRaw}
                        onChange={setEligibleWorkersRaw}
                        inputMode="numeric"
                        placeholder="Ex.: 5"
                        icon={<Users className="h-4 w-4" aria-hidden />}
                      />
                      <TextNumericField
                        id="averageSalary"
                        label={COPY.form.averageSalaryLabel}
                        hint={COPY.form.averageSalaryHint}
                        value={averageSalaryRaw}
                        onChange={setAverageSalaryRaw}
                        inputMode="decimal"
                        placeholder="Ex.: 900,00"
                        icon={<Euro className="h-4 w-4" aria-hidden />}
                      />
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-accent/30 p-4">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <Label htmlFor="contributionYears" className="text-sm font-medium text-gray-900">
                          {COPY.form.contributionTimeLabel}
                        </Label>
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-sm font-semibold text-secondary shadow-xs">
                          {formatYearsPt(contributionMonths)}
                        </span>
                      </div>
                      <input
                        id="contributionYears"
                        type="range"
                        min={0.5}
                        max={FCT_MAX_YEARS}
                        step={0.5}
                        value={contributionYears}
                        onChange={(event) => setContributionYears(Number(event.target.value))}
                        aria-valuetext={formatYearsPt(contributionMonths)}
                        className="mt-3 h-2 w-full cursor-pointer accent-secondary"
                      />
                      <div className="mt-1.5 flex justify-between text-xs text-gray-500">
                        <span>0,5 anos (6 meses)</span>
                        <span>5 anos (60 meses)</span>
                        <span>9,5 anos ({FCT_MAX_MONTHS} meses)</span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-gray-600">
                        {COPY.form.contributionTimeHint}
                      </p>
                    </div>

                    <TextNumericField
                      id="currentWorkersEstimate"
                      label={COPY.form.currentWorkersLabel}
                      hint={COPY.form.currentWorkersHint}
                      value={currentWorkersRaw}
                      onChange={setCurrentWorkersRaw}
                      inputMode="numeric"
                      placeholder="Ex.: 10"
                      icon={<Users className="h-4 w-4" aria-hidden />}
                    />

                    <div>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={hadPreviousReimbursements}
                        onClick={() => setHadPreviousReimbursements((current) => !current)}
                        className={cn(
                          "flex min-h-12 w-full cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 text-left text-sm transition",
                          hadPreviousReimbursements
                            ? "border-amber-300 bg-amber-50/70 text-gray-900"
                            : "border-gray-200 bg-white text-gray-700 hover:border-secondary/30",
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border",
                            hadPreviousReimbursements
                              ? "border-amber-600 bg-amber-600 text-white"
                              : "border-gray-300",
                          )}
                          aria-hidden
                        >
                          {hadPreviousReimbursements ? <CheckCircle2 className="h-3.5 w-3.5" /> : null}
                        </span>
                        <span className="font-medium">{COPY.form.previousReimbursementsLabel}</span>
                      </button>

                      {hadPreviousReimbursements ? (
                        <div
                          role="status"
                          className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm leading-relaxed text-amber-950"
                        >
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden />
                          <p>{COPY.form.previousReimbursementsWarning}</p>
                        </div>
                      ) : null}
                    </div>

                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div
            className="min-w-0 scroll-mt-24 space-y-6 lg:sticky lg:top-28 lg:col-start-2 lg:row-span-2 lg:row-start-1"
            id="resultado"
          >
            <ResultCard
              result={result}
              deadline={activeDeadline}
              hasClientDate={deadlineInfo !== null}
              onRequestPlan={scrollToProposal}
            />

            <div ref={proposalRef} id="pedir-plano" className="scroll-mt-24">
              <ProposalForm
                formStatus={formStatus}
                formError={formError}
                onFirstFocus={() => {
                  if (!formStarted.current) {
                    formStarted.current = trackContactFormStart("formacao-certificada");
                  }
                }}
                onSubmit={handleProposalSubmit}
              />
            </div>
          </div>

          <div className="min-w-0 space-y-6 lg:col-start-1 lg:row-start-2">
            {mode === "estimate" ? <EstimateDisclaimerCard /> : null}
            <NextStepsCard />
            <LegalCard />
            <FaqCard />
          </div>
        </div>
      </section>

      {hasInput ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white p-3 shadow-lg lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-xs text-gray-500">
                {result.isEstimate ? COPY.result.estimateLabel : COPY.result.knownLabel}
              </p>
              <p className="truncate text-lg font-bold text-gray-900" aria-live="polite">
                {formatEurPt(result.amountEur)}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={scrollToProposal}
              className="shrink-0 bg-secondary text-white hover:bg-secondary/90"
            >
              Pedir plano
            </Button>
          </div>
        </div>
      ) : null}
    </main>
  );
}

function EstimateDisclaimerCard() {
  return (
    <Card className="rounded-2xl border-gray-200 bg-gray-50 shadow-sm">
      <CardContent className="px-5 py-5 text-sm text-gray-700 md:px-6">
        <h2 className="text-base font-semibold text-gray-900">{COPY.form.estimateDisclaimerTitle}</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-gray-600">
          {COPY.form.estimateDisclaimerItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="mt-3 text-sm leading-relaxed text-gray-700">
          {COPY.form.estimateConfirmText}{" "}
          <a
            href={FCT_PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-secondary underline underline-offset-2"
          >
            {FCT_PORTAL_URL}
          </a>
        </p>
      </CardContent>
    </Card>
  );
}

function ModeTabButton({
  id,
  controls,
  active,
  onClick,
  children,
}: {
  id: string;
  controls: string;
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      id={id}
      type="button"
      role="tab"
      aria-selected={active}
      aria-controls={controls}
      onClick={onClick}
      className={cn(
        "cursor-pointer rounded-lg px-4 py-2.5 text-center text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary",
        active
          ? "bg-secondary text-white shadow-xs"
          : "bg-transparent text-gray-700 hover:bg-white/80 hover:text-gray-900",
      )}
    >
      {children}
    </button>
  );
}

function TextNumericField({
  id,
  label,
  hint,
  value,
  onChange,
  inputMode,
  placeholder,
  icon,
}: {
  id: string;
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
  inputMode: "decimal" | "numeric";
  placeholder: string;
  icon: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <Label htmlFor={id} className="flex items-center gap-2 leading-snug">
        <span className="shrink-0 text-secondary">{icon}</span>
        <span>{label}</span>
      </Label>
      <Input
        id={id}
        type="text"
        inputMode={inputMode}
        autoComplete="off"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-10 bg-white"
      />
      <p className="mt-1.5 text-xs leading-relaxed text-gray-600">{hint}</p>
    </div>
  );
}

function ResultCard({
  result,
  deadline,
  hasClientDate,
  onRequestPlan,
}: {
  result: ReturnType<typeof calculateFct>;
  deadline: FctDeadlineInfo;
  hasClientDate: boolean;
  onRequestPlan: () => void;
}) {
  const daysText = !hasClientDate
    ? "..."
    : deadline.daysRemaining === 1
      ? "1 dia"
      : `${deadline.daysRemaining} dias`;

  return (
    <Card className="rounded-2xl border-secondary/15 bg-white shadow-sm">
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center justify-between gap-2 text-lg">
          <span>{COPY.result.title}</span>
          <span className="rounded-full border border-secondary/20 bg-secondary/10 px-3 py-1 text-xs font-semibold text-gray-900">
            {result.isEstimate ? "Estimativa máxima" : "Saldo conhecido"}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5" aria-live="polite">
        <div className="rounded-xl bg-secondary p-5 text-white">
          <div className="text-sm text-white/85">
            {result.isEstimate ? COPY.result.estimateLabel : COPY.result.knownLabel}
          </div>
          <div className="mt-2 break-words text-3xl font-bold tracking-tight sm:text-4xl">
            {formatEurPt(result.amountEur)}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-white/90">
            {result.isEstimate ? COPY.result.estimateNote : COPY.result.knownNote}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-gray-100 bg-accent/50 p-3.5">
            <div className="text-xs font-medium text-gray-600">{COPY.result.perWorkerLabel}</div>
            <div className="mt-1 break-words text-xl font-bold text-gray-900">
              {result.amountPerWorkerEur !== null
                ? formatEurPt(result.amountPerWorkerEur)
                : "-"}
            </div>
            {result.amountPerWorkerEur === null ? (
              <div className="mt-0.5 text-xs text-gray-500">{COPY.result.perWorkerEmpty}</div>
            ) : null}
          </div>

          <div className="rounded-xl border border-gray-100 bg-accent/50 p-3.5">
            <div className="text-xs font-medium text-gray-600">{COPY.result.requestsLabel}</div>
            <div className="mt-1 text-xl font-bold text-gray-900">
              Até {result.maxRequests} pedidos
            </div>
            <div className="mt-0.5 text-xs text-gray-500">
              {result.maxRequests === 4 ? "Saldo igual ou superior a 400.000 €" : "Saldo inferior a 400.000 €"}
            </div>
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-secondary/15 bg-secondary/5 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
            <CalendarClock className="h-4 w-4 shrink-0 text-secondary" aria-hidden />
            <span>{COPY.result.deadlineTitle}</span>
          </div>

          <div className="space-y-2 text-sm text-gray-800">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-gray-600">
                {deadline.isExtensionPhase
                  ? COPY.result.deadlineExtensionLabel
                  : COPY.result.deadlineCurrentLabel}
              </span>
              <span className="font-bold text-gray-900">
                {deadline.activeDeadlineFormatted} ({daysText})
              </span>
            </div>

            {deadline.isExtensionPhase ? (
              <p className="text-xs font-medium text-amber-900">
                Contagem até {deadline.activeDeadlineFormatted}, {COPY.result.deadlineExtensionCaveat}.
              </p>
            ) : (
              <p className="text-xs leading-relaxed text-gray-600">
                {COPY.result.deadlineExtensionNote}
              </p>
            )}

            <div className="border-t border-secondary/15 pt-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-gray-600">{COPY.result.hearingLabel}</span>
                <span className="font-bold text-gray-900">{deadline.hearingDeadlineFormatted}</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-gray-600">
                {deadline.isExpired
                  ? COPY.result.expiredNote
                  : deadline.isHearingWindowPassed
                    ? COPY.result.hearingPassedNote
                    : COPY.result.hearingNote}
              </p>
            </div>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-gray-600">{COPY.result.requestsNote}</p>

        <Button
          type="button"
          onClick={onRequestPlan}
          className="h-auto min-h-11 w-full whitespace-normal bg-secondary py-3 text-center leading-snug text-white hover:bg-secondary/90"
        >
          {COPY.result.ctaButton}
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
        </Button>
      </CardContent>
    </Card>
  );
}

function ProposalForm({
  formStatus,
  formError,
  onFirstFocus,
  onSubmit,
}: {
  formStatus: "idle" | "loading" | "success" | "error";
  formError: string;
  onFirstFocus: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <Card className="rounded-2xl border-secondary/15 bg-white shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg leading-snug">
          <Mail className="h-5 w-5 shrink-0 text-secondary" aria-hidden />
          <span>{COPY.proposalForm.title}</span>
        </CardTitle>
        <p className="mt-1 text-sm leading-relaxed text-gray-600">
          {COPY.proposalForm.subtitle}
        </p>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-4"
          onSubmit={onSubmit}
          onFocusCapture={onFirstFocus}
          aria-busy={formStatus === "loading"}
          noValidate
        >
          <div>
            <Label htmlFor="fct-empresa">{COPY.proposalForm.empresaLabel}</Label>
            <Input
              id="fct-empresa"
              name="empresa"
              autoComplete="organization"
              maxLength={200}
              className="mt-1.5 bg-white"
              required
            />
          </div>

          <div>
            <Label htmlFor="fct-nome">{COPY.proposalForm.nomeLabel}</Label>
            <Input
              id="fct-nome"
              name="nome"
              autoComplete="name"
              maxLength={200}
              className="mt-1.5 bg-white"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="fct-email">{COPY.proposalForm.emailLabel}</Label>
              <Input
                id="fct-email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                className="mt-1.5 bg-white"
                required
              />
            </div>
            <div>
              <Label htmlFor="fct-telefone">{COPY.proposalForm.telefoneLabel}</Label>
              <Input
                id="fct-telefone"
                name="telefone"
                type="tel"
                autoComplete="tel"
                maxLength={40}
                className="mt-1.5 bg-white"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="fct-nif">{COPY.proposalForm.nifLabel}</Label>
            <Input
              id="fct-nif"
              name="nif"
              type="text"
              inputMode="numeric"
              maxLength={9}
              placeholder="500000000"
              className="mt-1.5 bg-white"
            />
            <p className="mt-1 text-xs text-gray-500">{COPY.proposalForm.nifHint}</p>
          </div>

          <div>
            <Label htmlFor="fct-mensagem">{COPY.proposalForm.mensagemLabel}</Label>
            <Textarea
              id="fct-mensagem"
              name="mensagem"
              rows={3}
              maxLength={1200}
              className="mt-1.5 bg-white"
              placeholder={COPY.proposalForm.mensagemPlaceholder}
            />
          </div>

          <div className="pointer-events-none absolute h-0 w-0 overflow-hidden opacity-0" aria-hidden="true">
            <Label htmlFor="fct-confirm-mail">Não preencher</Label>
            <Input id="fct-confirm-mail" name="confirm_mail" tabIndex={-1} autoComplete="off" />
          </div>

          <Button
            type="submit"
            disabled={formStatus === "loading"}
            className="h-11 w-full bg-secondary text-white hover:bg-secondary/90"
          >
            {formStatus === "loading" ? COPY.proposalForm.submitting : COPY.proposalForm.submit}
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
          </Button>

          <div aria-live="polite" aria-atomic="true">
            {formStatus === "success" ? (
              <p
                role="status"
                className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900"
              >
                {CONTACT_SUCCESS_MESSAGE}
              </p>
            ) : null}
            {formStatus === "error" ? (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900"
              >
                {formError || COPY.proposalForm.errorFallback}
              </p>
            ) : null}
          </div>

          <p className="text-center text-xs leading-relaxed text-gray-500">
            {COPY.proposalForm.privacyPrefix}{" "}
            <Link href="/politica-de-privacidade/" className="text-secondary underline underline-offset-2">
              {COPY.proposalForm.privacyLinkLabel}
            </Link>
            .
          </p>
        </form>
      </CardContent>
    </Card>
  );
}

function NextStepsCard() {
  return (
    <Card className="rounded-2xl border-secondary/15 bg-white shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg">{COPY.nextSteps.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <ol className="space-y-3">
          {COPY.nextSteps.steps.map((step, index) => (
            <li key={step.title} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary/10 text-xs font-bold text-secondary">
                {index + 1}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-900">{step.title}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-gray-600">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="rounded-xl border border-gray-200 bg-accent/40 p-4">
          <p className="text-sm font-semibold text-gray-900">
            {COPY.nextSteps.trainingExamplesTitle}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {COPY.nextSteps.trainingExamples.map((course) => (
              <span
                key={course}
                className="rounded-full border border-secondary/20 bg-white px-3 py-1 text-xs font-medium text-gray-800"
              >
                {course}
              </span>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-gray-600">
            {COPY.nextSteps.trainingEligibilityNote}
          </p>
        </div>

        <Link
          href={COPY.nextSteps.guideHref}
          className="inline-flex items-center gap-2 text-sm font-semibold text-secondary hover:underline"
        >
          <BookOpen className="h-4 w-4 shrink-0" aria-hidden />
          <span>{COPY.nextSteps.guideLinkLabel}</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
        </Link>
      </CardContent>
    </Card>
  );
}

function LegalCard() {
  return (
    <Card className="rounded-2xl border-secondary/15 bg-white shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg">{COPY.legal.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm leading-relaxed text-gray-700">
        <p>{COPY.legal.text}</p>
        <div className="space-y-2">
          {COPY.legal.links.map((source) => (
            <a
              key={source.href}
              href={source.href}
              target="_blank"
              rel="noopener noreferrer"
              className="block font-medium text-secondary hover:underline"
            >
              {source.label}
            </a>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function FaqCard() {
  return (
    <Card className="rounded-2xl border-secondary/15 bg-white shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg">{COPY.faqTitle}</CardTitle>
      </CardHeader>
      <CardContent className="divide-y divide-gray-100">
        {COPY.faq.map((item) => (
          <div key={item.question} className="py-4 first:pt-0 last:pb-0">
            <h3 className="text-sm font-semibold text-gray-900">{item.question}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-gray-600">{item.answer}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
