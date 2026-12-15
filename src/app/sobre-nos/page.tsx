import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { qualityPolicyMission, qualityPolicyPath, qualityPolicyTitle } from '@/content/quality-policy';
import { Features } from '@/components/ui/features';
import { ServicesShowcase } from '@/components/sections/services-showcase';
import { CertificationsShowcase } from '@/components/sections/certifications-showcase';
import { MEDISIGMA, organizationId, serializeJsonLd } from '@/lib/organization';
import { aboutUrl, directors, directorSchema } from '@/lib/leadership';
import { DEFAULT_OG_IMAGE } from '@/lib/social-metadata';

const title = 'Sobre o Grupo Medisigma | História da marca e direção';
const description = 'Conheça as origens da marca em Abrantes e a direção do Grupo Medisigma, Lda., sociedade constituída em 2022 e liderada por Ana Simões e Rui Simões.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  authors: [{ name: MEDISIGMA.name, url: aboutUrl }],
  creator: MEDISIGMA.name,
  keywords: [MEDISIGMA.name, 'Ana Simões', 'Rui Simões', 'Medicina do Trabalho', 'Abrantes'],
  alternates: { canonical: aboutUrl },
  openGraph: {
    type: 'website',
    locale: 'pt_PT',
    siteName: MEDISIGMA.name,
    title,
    description,
    url: aboutUrl,
    images: [{ ...DEFAULT_OG_IMAGE, alt: MEDISIGMA.name }],
  },
  twitter: { card: 'summary_large_image', title, description, images: [DEFAULT_OG_IMAGE.url] },
};

const aboutSchema = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  '@id': aboutUrl + '#page',
  url: aboutUrl,
  name: title,
  description,
  inLanguage: 'pt-PT',
  mainEntity: { '@id': organizationId },
  mentions: directors.map(director => ({ ...directorSchema(director), description: director.bio })),
};

export default function SobreNosPage() {
  return (
    <main className="min-h-screen bg-background divide-y divide-border">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(aboutSchema) }}
      />
      <section className="mx-auto max-w-5xl px-10 py-12 sm:px-14 sm:py-16">
        <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-6xl">
          Sobre o Grupo Medisigma
        </h1>
        <p className="mt-5 text-pretty text-lg leading-8 text-foreground/80 sm:text-xl sm:leading-8">
          Com sede em Abrantes, o Grupo Medisigma presta serviços de saúde e segurança no trabalho a empresas de todo o país.
        </p>

        <div className="mt-10 grid gap-8 md:grid-cols-2 md:gap-14">
          <section id="historia-da-marca" className="scroll-mt-28 border-t pt-6">
            <h2 className="text-xl font-semibold tracking-tight">
              <time dateTime="2002" className="mb-2 block text-4xl font-bold text-secondary dark:text-blue-300">2002</time>{' '}
              Origem da marca
            </h2>
            <p className="mt-3 text-pretty leading-7 text-foreground/80">
              Vítor Esteves e a mulher iniciaram em Abrantes o projeto familiar de medicina do trabalho
              que deu origem à marca. A pedido das empresas que acompanhavam, alargaram
              a atividade à segurança no trabalho, à segurança alimentar e à formação profissional.
            </p>
          </section>
          <section id="constituicao-do-grupo" className="scroll-mt-28 border-t pt-6">
            <h2 className="text-xl font-semibold tracking-tight">
              <time dateTime="2022" className="mb-2 block text-4xl font-bold text-secondary dark:text-blue-300">2022</time>{' '}
              Constituição do Grupo Medisigma, Lda.
            </h2>
            <p className="mt-3 text-pretty leading-7 text-foreground/80">
              A sociedade Grupo Medisigma, Lda., foi constituída a <time dateTime={MEDISIGMA.foundingDate}>11 de março de 2022</time>.
              Ana Simões e Rui Simões são os seus sócios-gerentes.
            </p>
          </section>
        </div>
      </section>

      <section id="direcao" aria-labelledby="direcao-titulo" className="scroll-mt-24 bg-card">
        <div className="mx-auto max-w-5xl px-10 py-12 sm:px-14 sm:py-16">
          <h2 id="direcao-titulo" className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
            Quem lidera o Grupo Medisigma?
          </h2>
          <p className="mt-4 text-pretty text-lg leading-8 text-foreground/80">
            Ana Simões e Rui Simões são os atuais co-CEOs do Grupo Medisigma.
          </p>
          <div className="mt-8 grid gap-9 md:grid-cols-2 md:gap-14">
            {directors.map((director) => (
              <article key={director.id} id={director.id} className="flex scroll-mt-28 flex-col items-start border-t pt-6">
                <h3 className="text-2xl font-semibold tracking-tight">{director.name}</h3>
                <p className="mt-1 font-medium text-secondary dark:text-blue-300">{director.jobTitle} do {MEDISIGMA.name}</p>
                <p className="my-4 text-pretty leading-7 text-foreground/80">{director.bio}</p>
                <a
                  href={director.linkedin}
                  className="mt-auto inline-flex items-center gap-1 py-2 font-medium underline underline-offset-4 hover:text-secondary dark:hover:text-blue-300"
                >
                  LinkedIn de {director.name}
                  <ArrowUpRight aria-hidden="true" size={18} />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 sm:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              <div className="text-center">
                <div className="text-4xl font-bold text-primary">
                  Vasta
                </div>
                <p className="text-sm text-muted-foreground">Experiência Comprovada</p>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-primary">
                  5000+
                </div>
                <p className="text-sm text-muted-foreground">Empresas Servidas</p>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-primary">
                  30000+
                </div>
                <p className="text-sm text-muted-foreground">Exames Realizados</p>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-primary">
                  98%
                </div>
                <p className="text-sm text-muted-foreground">Taxa de Satisfação</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission Statement */}
      <section className="py-16 sm:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-foreground mb-6">A Nossa Missão</h2>
              <p className="mt-2 mb-6 text-lg leading-8 text-muted-foreground max-w-4xl mx-auto">
                {qualityPolicyMission}
              </p>
              <Link href={qualityPolicyPath} className="font-semibold text-secondary underline underline-offset-4 hover:text-foreground">
                {qualityPolicyTitle}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section - O que fazemos & Valores */}
      <Features />

      {/* Services Section */}
      <ServicesShowcase />

      <CertificationsShowcase />
    </main>
  );
}
