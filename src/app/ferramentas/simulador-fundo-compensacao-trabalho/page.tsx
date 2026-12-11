import type { Metadata } from "next";
import SimuladorFundoCompensacaoClient from "./SimuladorFundoCompensacaoClient";
import { COPY, PAGE_METADATA } from "./copy";

const CANONICAL_URL =
  "https://www.medisigma.pt/ferramentas/simulador-fundo-compensacao-trabalho/";

export const metadata: Metadata = {
  title: { absolute: PAGE_METADATA.title },
  description: PAGE_METADATA.description,
  keywords:
    "simulador fundo compensação trabalho, simulador FCT, saldo FCT empresa, formação certificada FCT, prazo FCT 2026, reembolso FCT formação",
  openGraph: {
    title: PAGE_METADATA.title,
    description: PAGE_METADATA.description,
    type: "website",
    locale: "pt_PT",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: CANONICAL_URL,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "Simulador do saldo do Fundo de Compensação do Trabalho (FCT)",
      url: CANONICAL_URL,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      description: PAGE_METADATA.description,
      provider: {
        "@type": "Organization",
        name: "Grupo Medisigma",
        url: "https://www.medisigma.pt",
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: COPY.breadcrumb.home,
          item: "https://www.medisigma.pt/",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: COPY.breadcrumb.blog,
          item: "https://www.medisigma.pt/blog/fundo-compensacao-trabalho-formacao-passo-a-passo/",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: COPY.breadcrumb.current,
          item: CANONICAL_URL,
        },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: COPY.faq.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ],
};

export default function SimuladorFundoCompensacaoTrabalhoPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SimuladorFundoCompensacaoClient />
    </>
  );
}
