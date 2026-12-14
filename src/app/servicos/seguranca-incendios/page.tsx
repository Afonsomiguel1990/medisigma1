import { serviceIdentity } from "@/lib/organization";
import Image from "next/image";
import { ServiceMediaSection } from "@/components/service-media/section";
import React from 'react';
import { Metadata } from 'next';
import { ShieldCheck, FileText, Users, Zap, DoorOpen, DraftingCompass, CheckCircle, Calendar, RefreshCw } from 'lucide-react';
import { siteConfig } from "@/lib/config";
import { ContactLink } from "@/components/custom/contact-link";
import ContactForm from '@/components/ContactForm';
import { DEFAULT_OG_IMAGE } from "@/lib/social-metadata";

export const metadata: Metadata = {
  title: 'Segurança Contra Incêndios (SCIE) | Medidas e Extintores',
  description: 'Serviços completos de SCIE: elaboração de Medidas de Autoproteção, Projetos de Segurança, e comércio e manutenção de extintores. Conformidade com a Lei n.º 123/2019.',
  keywords: 'segurança contra incêndios, SCIE, medidas de autoproteção, projetos de segurança, manutenção de extintores, NP 4413, Lei 123/2019, MediSigma',
  openGraph: {
    url: "https://www.medisigma.pt/servicos/seguranca-incendios/",
    images: [DEFAULT_OG_IMAGE],
    title: 'Segurança Contra Incêndios (SCIE) | Medidas e Extintores | MediSigma',
    description: 'Serviços completos de SCIE: Medidas de Autoproteção, Projetos de Segurança, e manutenção de extintores.',
    type: 'website',
    locale: 'pt_PT',
  },
  alternates: {
    canonical: 'https://www.medisigma.pt/servicos/seguranca-incendios/',
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  ...serviceIdentity("seguranca-incendios"),
  'name': 'Segurança Contra Incêndios em Edifícios (SCIE)',
  'serviceType': 'Segurança Contra Incêndios',
  'description': 'Serviços completos de SCIE, incluindo Medidas de Autoproteção, Projetos de Segurança, e comércio e manutenção de extintores de acordo com a legislação em vigor.',
  'hasOfferCatalog': {
    '@type': 'OfferCatalog',
    'name': 'Serviços de SCIE',
    'itemListElement': [
      {
        '@type': 'Offer',
        'itemOffered': {
          '@type': 'Service',
          'name': 'Projetos de Segurança e Medidas de Autoproteção'
        }
      },
      {
        '@type': 'Offer',
        'itemOffered': {
          '@type': 'Service',
          'name': 'Comércio e Manutenção de Extintores e Carretéis'
        }
      },
    ]
  }
};

export default function SegurancaIncendiosPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <main className="min-h-screen bg-white flex flex-col divide-y divide-border">
        {/* Hero Section */}
        <section className="relative py-16 md:py-24 mx-4 md:mx-8 rounded-3xl mb-8">
          <div className="absolute inset-0 -z-10 pointer-events-none">
            <div className="animated-hero-background absolute inset-0 -z-10 h-full w-full [background:radial-gradient(125%_125%_at_50%_10%,var(--background)_40%,var(--secondary)_100%)] rounded-3xl"></div>
          </div>
          <div className="container mx-auto px-6 md:px-8 max-w-6xl">
            <div className="grid lg:grid-cols-2 gap-8 md:gap-12 items-center">
              <div>
                <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
                  Segurança Contra Incêndios (SCIE)
                </h1>
                <p className="text-lg md:text-xl text-gray-700 mb-8 leading-relaxed">
                  Acompanhamos as necessidades de segurança contra incêndios do edifício, desde a avaliação do enquadramento à organização das medidas e registos.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <a
                    href="#cta-section"
                    className="bg-secondary text-primary-foreground px-8 py-3 rounded-lg font-semibold hover:bg-secondary/90 transition-colors text-center cursor-pointer"
                  >
                    Fale connosco
                  </a>
                </div>
              </div>
              <div className="lg:text-right">
                <Image
                  src="/images/uploads/servicos/verificar-extintor.png"
                  alt="Técnico verificando extintores de segurança contra incêndios"
                  width={600}
                  height={327}
                  sizes="(max-width: 767px) calc(100vw - 80px), (max-width: 1023px) calc(100vw - 128px), 552px"
                  priority
                  fetchPriority="high"
                  className="rounded-xl shadow-2xl"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Projetos e Medidas Section */}
        <section className="py-16 md:py-20 mx-4 md:mx-0">
          <div className="container mx-auto px-6 md:px-8 max-w-6xl">
            <div className="text-center mb-16">
              <h2 className="text-2xl md:text-4xl font-bold text-primary mb-4">
                Porque Escolher a Medisigma?
              </h2>
              <p className="text-base md:text-lg text-muted-foreground max-w-3xl mx-auto">
                Experiência, qualificação e compromisso com a excelência em cada intervenção.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold text-primary mb-6">
                  Projetos e Medidas de Autoproteção
                </h2>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  O projeto e as medidas de autoproteção dependem da utilização-tipo, da categoria de risco e das características do edifício. O âmbito deve ser definido com o responsável de segurança e os técnicos intervenientes.
                </p>
                <div className="space-y-4">
                  {[
                    { icon: ShieldCheck, text: "Manutenção das condições de segurança definidas no projeto" },
                    { icon: Users, text: "Garantia de uma estrutura mínima de resposta a emergências" },
                    { icon: Zap, text: "Operacionalidade permanente de todos os equipamentos e sistemas" },
                    { icon: DoorOpen, text: "Evacuação segura dos ocupantes em caso de incêndio" },
                  ].map((item, index) => {
                    const Icon = item.icon;
                    return (
                      <div key={index} className="flex items-center gap-3">
                        <Icon className="w-5 h-5 text-secondary flex-shrink-0" />
                        <span className="text-muted-foreground">{item.text}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
              <div>
                <Image
                  src="/images/uploads/servicos/projecto-autoprotecao.png"
                  alt="Técnico desenvolvendo projeto de segurança contra incêndios"
                  width={500}
                  height={273}
                  sizes="(max-width: 580px) calc(100vw - 80px), 500px"
                  className="rounded-xl shadow-lg"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Processo Section */}
        <section className="bg-accent py-16 md:py-20 mx-4 md:mx-8 rounded-3xl">
          <div className="container mx-auto px-6 max-w-6xl">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-primary">O Nosso Processo de Execução</h2>
              <p className="text-lg text-muted-foreground mt-4 max-w-3xl mx-auto">Assumimos a responsabilidade por todo o processo, desde a análise inicial à entrega final da documentação.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8 text-center">
              <div>
                <div className="w-16 h-16 bg-secondary/10 text-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                  <DraftingCompass className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Levantamento e Desenho</h3>
                <p className="text-muted-foreground">Levantamento das instalações e equipamentos. Se não possuir plantas digitais, os nossos desenhadores tratam da sua criação.</p>
              </div>
              <div>
                <div className="w-16 h-16 bg-secondary/10 text-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Conceção Documental</h3>
                <p className="text-muted-foreground">Elaboração de toda a documentação necessária para as Medidas de Autoproteção e Projetos de SCIE.</p>
              </div>
              <div>
                <div className="w-16 h-16 bg-secondary/10 text-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Entrega e Implementação</h3>
                <p className="text-muted-foreground">Entrega da documentação final e apoio na implementação das medidas de segurança.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Manutenção de Extintores Section */}
        <section className="py-16 md:py-20">
          <div className="container mx-auto px-6 max-w-6xl">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <Image
                  src="/images/uploads/servicos/extintor-manutencao.png"
                  alt="Extintores de incêndio em manutenção técnica especializada"
                  width={500}
                  height={273}
                  sizes="(max-width: 580px) calc(100vw - 80px), 500px"
                  className="rounded-xl shadow-lg"
                  loading="lazy"
                />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-primary mb-6">
                  Comércio e Manutenção de Extintores e Carretéis
                </h2>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  Os extintores são equipamentos de primeira intervenção, essenciais no combate a incêndios na sua fase inicial. O fornecimento e a manutenção devem corresponder aos equipamentos e riscos identificados.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="bg-white p-6 rounded-xl shadow-lg border border-border">
                    <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-4">
                      <Calendar className="w-6 h-6 text-secondary" />
                    </div>
                    <h3 className="text-lg font-semibold text-primary mb-2">Manutenção Anual</h3>
                    <p className="text-muted-foreground text-sm">Verificação do estado do extintor e manutenção segundo o enquadramento e as instruções aplicáveis.</p>
                  </div>
                  <div className="bg-white p-6 rounded-xl shadow-lg border border-border">
                    <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-4">
                      <RefreshCw className="w-6 h-6 text-secondary" />
                    </div>
                    <h3 className="text-lg font-semibold text-primary mb-2">Carregamento e Recarga</h3>
                    <p className="text-muted-foreground text-sm">Substituição do agente extintor de 5 em 5 anos (carregamento) ou após utilização (recarga).</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-16 md:py-20 bg-accent mx-6 md:mx-8 rounded-3xl">
          <div className="container mx-auto px-6 max-w-4xl">
            <h2 className="text-3xl md:text-4xl font-bold text-primary mb-12 text-center">
              Perguntas Frequentes
            </h2>

            <div className="space-y-6">
              <details className="bg-white p-6 rounded-lg shadow-sm border border-border">
                <summary className="font-semibold text-primary cursor-pointer text-lg">
                  O que são Medidas de Autoproteção?
                </summary>
                <p className="mt-4 text-muted-foreground">
                  São medidas de organização e gestão da segurança, ajustadas ao edifício, que incluem os procedimentos e registos aplicáveis à prevenção e resposta a emergências.
                </p>
              </details>
              <details className="bg-white p-6 rounded-lg shadow-sm border border-border">
                <summary className="font-semibold text-primary cursor-pointer text-lg">
                  A manutenção de extintores é obrigatória?
                </summary>
                <p className="mt-4 text-muted-foreground">
                  A manutenção deve seguir a norma aplicável e as instruções do fabricante. Confirme o calendário dos equipamentos e mantenha os relatórios das intervenções disponíveis.
                </p>
              </details>
              <details className="bg-white p-6 rounded-lg shadow-sm border border-border">
                <summary className="font-semibold text-primary cursor-pointer text-lg">
                  O que faço se não tiver as plantas do meu edifício?
                </summary>
                <p className="mt-4 text-muted-foreground">
                  Caso não possua as plantas em formato digital (AutoCAD), a Medisigma dispõe de desenhadores qualificados para fazer o levantamento e a sua criação.
                </p>
              </details>
              <details className="bg-white p-6 rounded-lg shadow-sm border border-border">
                <summary className="font-semibold text-primary cursor-pointer text-lg">
                  De quanto em quanto tempo preciso de recarregar os extintores?
                </summary>
                <p className="mt-4 text-muted-foreground">
                  A recarga dos extintores de Pó Químico ABC e CO2 deve ser efetuada de 5 em 5 anos.
                </p>
              </details>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <ServiceMediaSection id="herdade-amarela" />

        <section id="cta-section" className="relative z-10 bg-secondary py-16 md:py-20 mx-4 md:mx-8 rounded-3xl mb-8">
          <div className="container mx-auto px-6 md:px-8 max-w-5xl">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="text-white">
                <h2 className="text-2xl md:text-4xl font-bold mb-4 md:mb-6">
                  Proteja o Seu Espaço contra Incêndios
                </h2>
                <p className="text-base md:text-lg text-primary-foreground/90 max-w-3xl mx-auto mb-8">
                  A prevenção de incêndios é fundamental para a segurança de pessoas e bens. Implementamos soluções completas de segurança contra incêndios adaptadas às suas necessidades.
                </p>

                <div className="space-y-4 mb-8 text-blue-100">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-white" />
                    <span>Conformidade com toda a legislação</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-white" />
                    <span>Planos de emergência personalizados</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-white" />
                    <span>Formação e treino especializado</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <ContactLink type="whatsapp"
                    href={`https://wa.me/${siteConfig.links.whatsapp}?text=Olá%2C%20estava%20no%20vosso%20website%20e%20gostaria%20de%20ter%20mais%20informações%20sobre%20Segurança%20contra%20Incêndios.`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white text-secondary px-8 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.515z" />
                    </svg>
                    WhatsApp
                  </ContactLink>
                  <ContactLink href="tel:241331504" type="phone" pagina="Serviço Segurança Contra Incêndios" className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-secondary transition-colors text-center">
                    241 331 504
                  </ContactLink>
                </div>
              </div>

              <ContactForm
                acceptMediaIntent
                pagina="Serviço Segurança Contra Incêndios"
                fonte="servicos/seguranca-incendios"
                servicoDefault="Segurança Contra Incêndios"
              />
            </div>
          </div>
        </section>
      </main>
    </>
  );
} 