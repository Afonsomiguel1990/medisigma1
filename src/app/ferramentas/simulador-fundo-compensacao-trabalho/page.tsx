import type { Metadata } from "next";
import SimuladorFundoCompensacaoClient from "./SimuladorFundoCompensacaoClient";
import { COPY, PAGE_METADATA } from "./copy";

const CANONICAL_URL =
  "https://www.medisigma.pt/ferramentas/simulador-fundo-compensacao-trabalho/";
const SHARE_IMAGE = "https://www.medisigma.pt/images/uploads/servicos/formacao-1.jpg";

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
    url: CANONICAL_URL,
    images: [
      {
        url: SHARE_IMAGE,
        alt: "Formação certificada da Medisigma numa empresa",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_METADATA.title,
    description: PAGE_METADATA.description,
    images: [SHARE_IMAGE],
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
      inLanguage: "pt-PT",
      isAccessibleForFree: true,
      image: SHARE_IMAGE,
      offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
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
