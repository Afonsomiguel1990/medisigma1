import type { ServiceMediaId } from './service-media';
import type { CommercialHeroImage } from '@/components/commercial-hero';

export type TechnicalService = {
  key: string; name: string; title: string; description: string; intro: string;
  image: CommercialHeroImage; action: string;
  scopeTitle: string; scope: string[]; deliverables: string[]; preparation: string[];
  deliverablesTitle?: string; preparationTitle?: string; questionsTitle?: string;
  contactTitle: string; contactText: string;
  questions: { question: string; answer: string }[];
  links: { href: string; label: string }[]; media: ServiceMediaId[];
};

export const technicalServices = {
  legionella: {
    key: 'legionella', name: 'Legionella', title: 'Plano de prevenção e controlo de Legionella',
    description: 'A Medisigma avalia o risco de Legionella nas redes de água do seu edifício. Peça uma proposta para preparar ou rever o plano e acompanhar as análises.',
    intro: 'Quem faz a manutenção do seu edifício precisa de saber o que verificar na rede de água e quando fazê-lo. A Medisigma avalia o risco de Legionella e ajuda a sua equipa a preparar o primeiro plano ou a rever o que já tem.',
    image: { src: '/images/uploads/servicos/legionella-recolher-amostra.png', alt: 'Recolha de uma amostra de água para avaliação de Legionella' },
    action: 'Pedir proposta para prevenção de Legionella',
    scopeTitle: 'Como avaliamos o risco no seu edifício?',
    scope: [
      'Começamos com quem conhece a instalação. Identificamos as redes de água e os equipamentos em uso, como a rede de água quente de um hotel ou as torres de arrefecimento de uma fábrica. Se já tem um plano, registos de manutenção ou análises anteriores, usamos essa informação na avaliação.',
      'A partir daí, explicamos que sistemas precisam de um plano de prevenção e controlo e quais exigem um programa de manutenção e limpeza. Quando o serviço inclui análises, organizamos as colheitas, entregamos os resultados e explicamos à sua equipa o que fazer a seguir.',
    ],
    deliverablesTitle: 'O que inclui o plano de prevenção de Legionella?',
    deliverables: [
      'A descrição dos sistemas de água abrangidos e a avaliação dos riscos identificados em cada um.',
      'Um programa de manutenção e limpeza que indica quando fazer cada tarefa, quem a executa e quem a verifica.',
      'Os pontos de controlo, as análises previstas e as medidas a tomar se um resultado exigir intervenção.',
      'Registos onde a equipa anota, por exemplo, a data de uma intervenção, o equipamento e o nome de quem fez a manutenção.',
    ],
    preparationTitle: 'O que precisamos de saber para preparar a proposta?',
    preparation: [
      'Em que concelho fica a instalação e como é utilizada, por exemplo, como hotel, condomínio, fábrica ou unidade de saúde.',
      'Que redes e equipamentos conhece, como chuveiros, circuitos de água quente ou torres de arrefecimento.',
      'Se procura uma primeira avaliação, a revisão de um plano existente ou apoio com as análises.',
    ],
    questionsTitle: 'Dúvidas sobre o plano e as análises',
    contactTitle: 'Peça uma proposta para a sua instalação',
    contactText: 'Diga-nos o que motivou o pedido. Se vai abrir um edifício, fez obras na rede de água ou recebeu um resultado que precisa de esclarecer, pode começar por aí. Respondemos em até 48 horas úteis.',
    questions: [
      { question: 'Posso pedir uma proposta sem saber que sistemas estão abrangidos?', answer: 'Sim. Para começar, indique o tipo de edifício e os equipamentos que conhece. A nossa equipa ajuda a identificar as redes e os sistemas a avaliar.' },
      { question: 'Já temos um plano. Quando faz sentido revê-lo?', answer: 'Se fizeram obras na rede, se a utilização do edifício mudou ou se uma análise trouxe um resultado que exige atenção, revemos consigo o plano existente. Verificamos que procedimentos e registos precisam de ser atualizados.' },
      { question: 'Já tenho resultados de análises. Ainda preciso de um plano?', answer: 'As análises mostram o resultado das amostras recolhidas. A obrigação de ter um plano depende dos sistemas instalados. Quando o plano se aplica, é nele que ficam as tarefas de prevenção, os responsáveis e os procedimentos para atuar perante os resultados.' },
    ],
    links: [
      { href: '/faqs/legionella/', label: 'Perguntas frequentes sobre Legionella' },
      { href: '/blog/plano-prevencao-controlo-legionella-empresas/', label: 'Guia de prevenção de Legionella para empresas' },
      { href: 'https://diariodarepublica.pt/dr/legislacao-consolidada/lei/2018-116125843', label: 'Consultar a Lei n.º 52/2018 no Diário da República' },
    ], media: [],
  },
  radao: {
    key: 'radao', name: 'Radão', title: 'Medição de radão em empresas',
    description: 'Saiba quanto radão existe no ar das suas instalações. Fale com a Medisigma sobre a medição de radão e os próximos passos para a sua empresa.',
    intro: 'O radão é um gás radioativo natural, sem cor nem cheiro, que pode acumular-se dentro dos edifícios. Medir a sua concentração permite conhecer o ar que a sua equipa respira. Fale com a Medisigma sobre a avaliação das suas instalações.',
    image: { src: '/images/servicos/radao-edificio.webp', alt: 'Ilustração em corte de um edifício, com o percurso do radão do solo para os espaços interiores' },
    action: 'Quero avaliar o radão', scopeTitle: 'Saiba o que se passa no seu edifício',
    scope: ['Conte-nos onde ficam as instalações e como são utilizadas. A localização e os pisos ocupados ajudam a preparar a avaliação.', 'Definimos consigo os espaços a avaliar e as condições da medição antes do início.', 'Acompanhamos o pedido até aos resultados e ajudamos a esclarecer os próximos passos.'],
    deliverables: ['Proposta de medição para os espaços da sua empresa.', 'Resultados e relatório da avaliação contratada.', 'Orientação sobre os passos seguintes, de acordo com os resultados.'],
    preparation: ['O concelho onde ficam as instalações.', 'Os pisos utilizados pela equipa e a existência de caves.', 'Se já foram feitas medições ou alterações à ventilação.'],
    contactTitle: 'Comece por conhecer o radão nas suas instalações.',
    contactText: 'Tem dúvidas sobre a medição ou quer avançar com uma avaliação? Conte-nos onde fica a sua empresa. Ajudamos a perceber o que é necessário e a preparar o próximo passo. Respondemos em até 48 horas úteis.',
    questions: [
      { question: 'Como sei se existe radão no meu edifício?', answer: 'O radão está presente no ar, mas a concentração varia de edifício para edifício. A medição permite conhecer a situação das suas instalações. O mapa de suscetibilidade ajuda a enquadrar a zona, mas não substitui essa medição.' },
      { question: 'Quanto tempo demora uma medição de radão?', answer: 'A APA recomenda que a monitorização inicial com detetores passivos decorra durante pelo menos três meses, podendo ir até um ano. A duração e os pontos de medição são definidos de acordo com o edifício e o objetivo da avaliação.' },
      { question: 'Preciso de saber quantos detetores são necessários?', answer: 'Pode contactar-nos sem essa informação. Começamos pela localização, pelos pisos ocupados e pela utilização dos espaços para preparar a medição.' },
    ],
    links: [{ href: '/blog/o-que-e-o-radao/', label: 'Radão no local de trabalho: o que precisa de saber' }, { href: 'https://apambiente.pt/prevencao-e-gestao-de-riscos/radao', label: 'Informação da APA sobre o radão' }], media: [],
  },
  'ruido-ocupacional': {
    key: 'ruido-ocupacional', name: 'Ruído Ocupacional', title: 'Avaliação de ruído ocupacional',
    description: 'Medição de ruído no trabalho, avaliação da exposição e relatório técnico. A Medisigma ajuda a definir as medidas de prevenção para a sua equipa.',
    intro: 'Quanto ruído acompanha a sua equipa ao longo do dia? Medimos a exposição durante o trabalho e ajudamos a perceber onde é preciso atuar. Veja a nossa equipa numa avaliação na Sofalca, em Abrantes.',
    image: { src: '/media/servicos/avaliacao-ruido-sofalca.webp', alt: 'Equipa Medisigma a realizar uma avaliação de ruído na Sofalca, em Abrantes', position: 'center 52%' },
    action: 'Pedir avaliação de ruído', scopeTitle: 'Medir durante o trabalho faz a diferença',
    scope: ['Conhecemos as tarefas, as máquinas e os turnos para perceber como varia a exposição ao ruído.', 'Realizamos medições em condições representativas da atividade, nos períodos combinados com a empresa.', 'Analisamos os resultados e identificamos medidas para apoiar a proteção dos trabalhadores.'],
    deliverables: ['Registo das tarefas e das condições avaliadas.', 'Relatório com os resultados e o enquadramento da exposição.', 'Recomendações para orientar as medidas de prevenção.'],
    preparation: ['A atividade da empresa e a localização das instalações.', 'As tarefas ou máquinas que pretende avaliar.', 'Os turnos e as alterações recentes a equipamentos ou processos.'],
    contactTitle: 'Perceba onde o ruído exige atenção.',
    contactText: 'Uma máquina nova, uma tarefa ruidosa ou uma avaliação por atualizar? Conte-nos o que se passa na sua empresa. Preparamos consigo a avaliação em condições reais de trabalho e respondemos em até 48 horas úteis.',
    questions: [
      { question: 'A medição deve decorrer com as máquinas a funcionar?', answer: 'Sim, quando fazem parte do trabalho a avaliar. Combinamos consigo os períodos e as tarefas para que a medição represente a atividade habitual.' },
      { question: 'Uma leitura junto de uma máquina representa todo o turno?', answer: 'A exposição depende das tarefas, da duração e das variações ao longo do dia. A avaliação tem em conta esse conjunto para interpretar os resultados.' },
      { question: 'Este serviço abrange ruído de vizinhança?', answer: 'Este serviço avalia a exposição dos trabalhadores ao ruído. Se a sua questão é ruído de vizinhança ou licenciamento acústico, descreva-a no contacto para podermos orientar o pedido.' },
    ],
    links: [{ href: '/blog/ruido-no-trabalho-avaliacao-medicao/', label: 'Quando avaliar e medir o ruído no trabalho' }, { href: '/servicos/seguranca-no-trabalho/', label: 'Acompanhamento em segurança no trabalho' }], media: ['sofalca-ruido'],
  },
  'qualidade-do-ar-interior': {
    key: 'qualidade-do-ar-interior', name: 'Qualidade do Ar Interior', title: 'Avaliação da qualidade do ar interior',
    description: 'Avaliação da qualidade do ar em escritórios, comércio e serviços. Medições, relatório e recomendações da Medisigma para as suas instalações.',
    intro: 'O ar de um escritório faz parte das condições de trabalho de todos os dias. A Medisigma avalia os espaços, realiza as medições adequadas e ajuda a perceber o que pode melhorar no seu edifício.',
    image: { src: '/images/servicos/qualidade-ar-interior.webp', alt: 'Ilustração de uma sala de trabalho com a circulação de ar a partir do sistema de ventilação' },
    action: 'Pedir avaliação do ar interior', scopeTitle: 'Conhecer o ar para decidir o que melhorar',
    scope: ['Começamos pela utilização do edifício, a ocupação e a ventilação, bem como pelo motivo do seu pedido.', 'Escolhemos os espaços e os parâmetros de medição adequados à avaliação.', 'Realizamos as medições e apresentamos os resultados com recomendações para a empresa.'],
    deliverables: ['Avaliação ajustada ao edifício e à sua utilização.', 'Relatório com os parâmetros medidos, as condições e os resultados.', 'Recomendações para orientar melhorias e acompanhamento.'],
    preparation: ['O tipo de edifício e a localização.', 'Como são utilizados os espaços e em que horários.', 'O motivo da avaliação e se existem medições anteriores.'],
    contactTitle: 'Vamos conhecer melhor o ar do seu espaço.',
    contactText: 'Quer avaliar um escritório, uma loja ou um alojamento? Fale-nos do edifício e do que o levou a procurar este serviço. A nossa equipa ajuda a definir a avaliação e responde em até 48 horas úteis.',
    questions: [
      { question: 'Que parâmetros são medidos?', answer: 'Os parâmetros dependem do edifício, da utilização e do objetivo da avaliação. A proposta identifica as medições incluídas. Uma leitura de CO₂, por si só, não caracteriza todos os fatores da qualidade do ar.' },
      { question: 'A avaliação inclui radão?', answer: 'O radão precisa de uma estratégia de medição própria. Se pretende avaliar este risco, escolha Radão no pedido ou diga-nos que precisa de ambos os serviços.' },
      { question: 'O edifício deve estar ocupado durante a medição?', answer: 'As condições devem representar a utilização que se pretende avaliar. A equipa combina consigo os horários e a preparação necessária.' },
    ],
    links: [{ href: '/blog/qualidade-do-ar-interior-como-avaliar/', label: 'Como se avalia a qualidade do ar interior' }, { href: '/servicos/radao/', label: 'Medição de radão nas instalações' }, { href: 'https://apambiente.pt/ar-e-ruido/ar-interior', label: 'Informação da APA sobre o ar interior' }], media: [],
  },
} satisfies Record<string, TechnicalService>;

export type TechnicalServiceKey = keyof typeof technicalServices;
export const priorityServices = [
  { key: 'legionella', name: 'Legionella', purpose: 'Redes de água, equipamentos e prevenção.' },
  { key: 'ruido-ocupacional', name: 'Ruído ocupacional', purpose: 'Exposição dos trabalhadores durante as tarefas.' },
  { key: 'manutencao-extintores', name: 'Manutenção de extintores', purpose: 'Acompanhamento dos equipamentos da instalação.' },
  { key: 'seguranca-alimentar', name: 'HACCP e segurança alimentar', purpose: 'Procedimentos e acompanhamento do estabelecimento.' },
] as const;
