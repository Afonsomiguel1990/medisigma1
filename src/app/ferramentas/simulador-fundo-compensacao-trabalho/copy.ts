import { FCT_PORTAL_URL } from "@/lib/simulador-fct";

export const PAGE_METADATA = {
  title: "Simulador do Fundo de Compensação do Trabalho (FCT) | Medisigma",
  description:
    "Estime quanto pode ter no Fundo de Compensação do Trabalho, veja os dias até ao prazo e a data limite para comunicar aos trabalhadores, e peça um plano de formação certificada.",
};

export const COPY = {
  breadcrumb: {
    home: "Início",
    blog: "Guia FCT para formação",
    current: "Simulador do FCT",
  },
  hero: {
    badge: "Ferramenta gratuita",
    title: "Simulador do saldo do Fundo de Compensação do Trabalho (FCT)",
    subtitle:
      "Perceba quanto dinheiro a sua empresa pode ter disponível no FCT, quanto tempo falta para pedir o reembolso e como aplicar esse valor em formação certificada.",
  },
  modes: {
    known: {
      label: "Já sei o meu saldo",
      description:
        "Introduza o saldo consultado no portal dos Fundos de Compensação para calcular o valor por trabalhador, os prazos e o número de pedidos permitido.",
    },
    estimate: {
      label: "Quero uma estimativa",
      description:
        "Calcule um valor máximo indicativo a partir dos descontos feitos entre outubro de 2013 e março de 2023 (0,925% da retribuição base e diuturnidades, 12 meses por ano).",
    },
  },
  form: {
    title: "Dados da empresa",
    knownBalanceLabel: "Saldo do FCT em euros",
    knownBalanceHint:
      "Consulte o saldo real no portal dos Fundos de Compensação com o NISS e a palavra-passe da Segurança Social Direta. Aceita vírgula decimal (ex.: 2497,50).",
    currentWorkersLabel: "Número de trabalhadores atuais",
    currentWorkersHint:
      "Trabalhadores com contrato de trabalho (não inclui estagiários). Usado para calcular o valor disponível por trabalhador.",
    eligibleWorkersLabel: "Trabalhadores abrangidos pelo FCT (média)",
    eligibleWorkersHint:
      "Média de trabalhadores com contrato iniciado a partir de 1 de outubro de 2013 e duração superior a 2 meses.",
    averageSalaryLabel: "Salário base médio mensal em euros",
    averageSalaryHint:
      "Inclui retribuição base e diuturnidades (12 vezes por ano). Aceita vírgula decimal (ex.: 950,00).",
    contributionTimeLabel: "Tempo médio de descontos (10/2013 a 03/2023)",
    contributionTimeHint:
      "Os descontos vigoraram entre outubro de 2013 e março de 2023 (a obrigação de abril de 2023 foi extinta). Limite máximo: 9,5 anos (114 meses).",
    previousReimbursementsLabel: "A empresa já pediu reembolsos ao FCT",
    previousReimbursementsWarning:
      "Os reembolsos já pedidos no passado (por exemplo, quando um contrato terminou) já saíram da conta, pelo que o saldo real será inferior a esta estimativa máxima.",
    estimateDisclaimerTitle: "Porque o saldo real tende a ser menor do que a estimativa",
    estimateDisclaimerItems: [
      "Parte dos montantes foi devolvida ao FGCT em 2024 e eventuais dívidas ao FGCT são descontadas.",
      "Reembolsos pedidos anteriormente (como cessações de contrato) já foram retirados.",
      "O valor em euros depende da cotação mensal das unidades de participação.",
    ],
    estimateConfirmText:
      "Esta estimativa representa apenas um valor máximo indicativo. Confirme sempre o saldo real da sua empresa no portal oficial dos Fundos de Compensação.",
  },
  result: {
    title: "Resumo da simulação",
    knownLabel: "Saldo indicado",
    estimateLabel: "Valor máximo estimado",
    knownNote:
      "O valor final transferido depende da cotação das unidades de participação na data de aprovação do pedido.",
    estimateNote:
      "Valor máximo indicativo, não corresponde ao saldo real. Confirme sempre em fundoscompensacao.pt.",
    perWorkerLabel: "Valor por trabalhador atual",
    perWorkerEmpty: "Indique os trabalhadores atuais",
    requestsLabel: "Pedidos permitidos",
    requestsNote:
      "Na lei em vigor: até 2 pedidos se o saldo for inferior a 400.000 euros e até 4 pedidos se for igual ou superior. O acordo de 10/12/2026 prevê eliminar este limite, mas ainda não está em lei.",
    deadlineTitle: "Prazos e calendário",
    deadlineCurrentLabel: "Prazo na lei em vigor",
    deadlineExtensionLabel: "Prazo previsto (aditamento de 10/12/2026)",
    deadlineExtensionCaveat: "se o prolongamento for publicado em lei",
    deadlineExtensionNote:
      "A 10 de dezembro de 2026, o Governo e os parceiros sociais assinaram um aditamento ao Acordo Tripartido para prolongar o prazo até 30/09/2027, mas essa alteração ainda tem de ser publicada em lei.",
    hearingLabel: "Data limite para comunicar aos trabalhadores",
    hearingNote:
      "Sem comissão de trabalhadores ou estruturas sindicais, basta comunicar aos trabalhadores com 10 dias consecutivos de antecedência.",
    hearingPassedNote:
      "A janela de 10 dias consecutivos antes do prazo de referência já passou. Confirme o estado legislativo do prolongamento e prepare o processo com urgência.",
    expiredNote:
      "A data de referência já foi ultrapassada. Confirme no portal dos Fundos de Compensação se existe novo enquadramento legal em vigor.",
    ctaButton: "Receber um plano de formação para este valor",
  },
  nextSteps: {
    title: "Próximos passos para usar o FCT em formação",
    steps: [
      {
        title: "Consultar o saldo real no portal",
        detail:
          "Aceda a fundoscompensacao.pt com o NISS e a palavra-passe da Segurança Social Direta para confirmar o saldo exato em euros e o número de pedidos disponíveis.",
      },
      {
        title: "Fazer o levantamento de necessidades",
        detail:
          "Defina um plano de formação certificada com entidade formadora certificada (por exemplo, DGERT). Pode pedir o reembolso antes da formação se tiver um plano estruturado.",
      },
      {
        title: "Comunicar aos trabalhadores (10 dias antes)",
        detail:
          "Ouça a comissão de trabalhadores ou estruturas sindicais, se existirem; caso contrário, comunique aos trabalhadores com pelo menos 10 dias consecutivos de antecedência.",
      },
      {
        title: "Submeter o pedido com a lista por NISS",
        detail:
          "Carregue no portal a lista de beneficiários com NISS, finalidade formação e valor atribuído a cada trabalhador com contrato de trabalho (estagiários não são elegíveis).",
      },
      {
        title: "Guardar provas para a ACT",
        detail:
          "Arquive o plano de formação, a comunicação datada aos trabalhadores, o comprovativo do pedido, as faturas, os registos de presença e os certificados emitidos.",
      },
    ],
    trainingExamplesTitle: "Exemplos de formação certificada em SST na Medisigma",
    trainingExamples: [
      "Primeiros socorros",
      "Segurança e higiene no trabalho",
      "Combate a incêndios e evacuação",
      "Segurança alimentar (HACCP)",
    ],
    trainingEligibilityNote:
      "A formação tem de ser certificada, destinar-se a trabalhadores com contrato de trabalho (não estagiários) e referir-se a custos a partir de 1/1/2024. O FCT é compatível com o Cheque-Formação do IEFP.",
    guideLinkLabel: "Ler o guia completo passo a passo sobre o FCT para formação",
    guideHref: "/blog/fundo-compensacao-trabalho-formacao-passo-a-passo/",
  },
  proposalForm: {
    title: "Receber um plano de formação para este valor",
    subtitle:
      "Enviamos uma proposta de formação certificada ajustada à sua equipa e ao valor simulado. O resumo da simulação segue automaticamente no pedido.",
    empresaLabel: "Nome da empresa *",
    nomeLabel: "Nome",
    emailLabel: "Email *",
    telefoneLabel: "Telefone",
    nifLabel: "NIF (opcional)",
    nifHint: "9 algarismos, sem espaços.",
    mensagemLabel: "Mensagem (opcional)",
    mensagemPlaceholder:
      "Ex.: queremos usar o saldo em formação de primeiros socorros, combate a incêndios e HACCP para a equipa.",
    submit: "Pedir plano de formação",
    submitting: "A enviar...",
    errorRequired: "Preencha o nome da empresa e um email válido.",
    errorNif: "Indique o NIF com 9 algarismos ou deixe o campo vazio.",
    errorFallback: "Não foi possível enviar o pedido. Tente novamente ou ligue 241 331 504.",
    privacyPrefix: "* Campos obrigatórios. Os seus dados serão tratados com confidencialidade nos termos da nossa",
    privacyLinkLabel: "Política de Privacidade",
  },
  legal: {
    title: "Enquadramento legal",
    text:
      "O FCT foi criado pela Lei n.º 70/2013 (artigos 12.º e 13.º, redação original), com entregas mensais de 0,925% sobre a retribuição base e diuturnidades, 12 vezes por ano, para contratos celebrados a partir de 1 de outubro de 2013 com duração superior a 2 meses. Desde 1 de janeiro de 2024 (Decreto-Lei n.º 115/2023), o saldo passou a conta global por empresa e pode financiar formação certificada dos trabalhadores, habitação dos trabalhadores, investimentos acordados com estruturas representativas (como refeitórios ou creches) ou até 50% da compensação por cessação de contrato.",
    links: [
      {
        href: FCT_PORTAL_URL,
        label: "Portal oficial dos Fundos de Compensação (fundoscompensacao.pt)",
      },
      {
        href: "https://diariodarepublica.pt/dr/legislacao-consolidada/lei/2013-70381999",
        label: "Lei n.º 70/2013 - Diário da República",
      },
      {
        href: "https://diariodarepublica.pt/dr/detalhe/decreto-lei/115-2023-261867080",
        label: "Decreto-Lei n.º 115/2023 - Diário da República",
      },
    ],
  },
  faqTitle: "Perguntas frequentes",
  faq: [
    {
      question: "A estimativa do simulador é o saldo real da minha empresa?",
      answer:
        "Não. A estimativa calcula apenas um valor máximo indicativo com base na taxa legal de 0,925% sobre a retribuição base e diuturnidades. O saldo real costuma ser menor devido à devolução ao FGCT em 2024, eventuais dívidas descontadas, reembolsos já pedidos e variação mensal das unidades de participação. Confirme sempre o saldo em fundoscompensacao.pt.",
    },
    {
      question: "Qual é o prazo para pedir o reembolso do FCT?",
      answer:
        "Na lei em vigor, o prazo para submeter pedidos termina a 31 de dezembro de 2026. A 10 de dezembro de 2026 foi assinado um aditamento ao Acordo Tripartido para prolongar o prazo até 30 de setembro de 2027, mas essa alteração ainda tem de ser publicada em lei.",
    },
    {
      question: "Quando tenho de comunicar aos trabalhadores antes de pedir o dinheiro?",
      answer:
        "Se a empresa não tiver comissão de trabalhadores nem estruturas sindicais, tem de comunicar aos trabalhadores com pelo menos 10 dias consecutivos de antecedência face ao pedido. Para o prazo de 31 de dezembro de 2026, a data limite de comunicação é 21 de dezembro de 2026.",
    },
    {
      question: "Que formação pode ser paga com o saldo do FCT?",
      answer:
        "Tem de ser formação certificada, ministrada por uma entidade formadora certificada (por exemplo, pela DGERT), destinada apenas a trabalhadores com contrato de trabalho (estagiários não estão incluídos) e relativa a custos a partir de 1 de janeiro de 2024. Pode pedir o reembolso antes de iniciar a formação se existir um plano de formação estruturado.",
    },
    {
      question: "Posso acumular o FCT com o Cheque-Formação do IEFP?",
      answer:
        "Segundo as FAQ oficiais do portal dos Fundos de Compensação, sim. O saldo do FCT pertence à empresa e não é considerado financiamento público, por isso pode juntar-se ao Cheque-Formação do IEFP.",
    },
  ],
} as const;
