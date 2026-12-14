import { serviceIdentity } from "@/lib/organization";
import Image from "next/image";
import { ServiceRequestGuide } from '@/components/service-request-guide';
import { ServiceMediaSection } from "@/components/service-media/section";
import React from 'react';
import { Metadata } from 'next';
import { ShieldCheck, CheckCircle, FileText } from 'lucide-react';
import { siteConfig } from "@/lib/config";
import { ContactLink } from "@/components/custom/contact-link";
import ContactForm from '@/components/ContactForm';
import { DEFAULT_OG_IMAGE } from "@/lib/social-metadata";

export const metadata: Metadata = {
    title: 'Manutenção de Extintores | Certificação NP 4413',
    description: 'Manutenção de extintores, verificação do estado dos equipamentos e registo das intervenções. Peça uma proposta para as suas instalações.',
    keywords: 'manutenção extintores, recarga extintores, NP 4413, segurança contra incêndios, medisigma',
    openGraph: {
        url: "https://www.medisigma.pt/servicos/manutencao-extintores/",
        images: [DEFAULT_OG_IMAGE],
        title: 'Manutenção de Extintores | Certificação NP 4413 | MediSigma',
        description: 'Manutenção de extintores e acompanhamento das necessidades identificadas nas instalações.',
        type: 'website',
        locale: 'pt_PT',
    },
    alternates: {
        canonical: 'https://www.medisigma.pt/servicos/manutencao-extintores/',
    },
};

const jsonLd = {
    '@context': 'https://schema.org',
    ...serviceIdentity("manutencao-extintores"),
    'name': 'Manutenção de Extintores',
    'serviceType': 'Segurança Contra Incêndios',
    'description': 'Serviço de manutenção preventiva e corretiva de extintores de incêndio, com registo das intervenções.',
};

export default function ManutencaoExtintoresPage() {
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
                                    Manutenção de Extintores
                                </h1>
                                <p className="text-lg md:text-xl text-gray-700 mb-8 leading-relaxed">
                                    Verificamos o estado dos extintores e identificamos as intervenções necessárias. O acompanhamento inclui registos para a gestão dos equipamentos.
                                </p>
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <a
                                        href="#cta-section"
                                        className="bg-secondary text-primary-foreground px-8 py-3 rounded-lg font-semibold hover:bg-secondary/90 transition-colors text-center cursor-pointer"
                                    >
                                        Pedir Orçamento
                                    </a>
                                </div>
                            </div>
                            <div className="lg:text-right">
                                <Image
                                    src="/images/uploads/tecnico.jpg"
                                    alt="Técnico a realizar manutenção de extintor"
                                    width={600}
                                    height={400}
                                    sizes="(max-width: 767px) calc(100vw - 80px), (max-width: 1023px) calc(100vw - 128px), 552px"
                                    priority
                                    fetchPriority="high"
                                    className="rounded-xl shadow-2xl object-cover h-[400px] w-full"
                                />
                            </div>
                        </div>
                    </div>
                </section>
<ServiceRequestGuide serviceKey="manutencao-extintores" />

                {/* Content Section */}
                <section className="py-16 md:py-20 mx-4 md:mx-0">
                    <div className="container mx-auto px-6 md:px-8 max-w-6xl">

                        {/* Intro Text */}
                        <div className="max-w-3xl mx-auto text-center mb-16">
                            <h2 className="text-2xl md:text-4xl font-bold text-primary mb-6">
                                Porquê realizar a Manutenção?
                            </h2>
                            <p className="text-muted-foreground leading-relaxed text-lg">
                                Como qualquer outro meio de combate ao incêndio, torna-se necessário que os extintores estejam operacionais quando têm que ser utilizados, o que implica a existência de ações periódicas de Inspeção, de Manutenção e recarga.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-2 gap-12 items-start">
                            <div>
                                <h3 className="text-2xl font-bold text-primary mb-6 flex items-center gap-3">
                                    <CheckCircle className="text-secondary w-6 h-6" />
                                    O que inclui a manutenção?
                                </h3>
                                <p className="mb-6 text-muted-foreground">
                                    A manutenção dos extintores é composta por 10 testes essenciais e inclui a verificação minuciosa de todos os componentes:
                                </p>
                                <ul className="space-y-3 mb-8">
                                    {[
                                        "Do selo e do manómetro",
                                        "Do exterior do corpo do extintor",
                                        "Do exterior do conjunto da válvula",
                                        "Da mangueira",
                                        "Do difusor",
                                        "Das instruções de utilização",
                                        "Da pressão, através do manómetro",
                                        "Do extintor, para averiguar possíveis danos interiores",
                                        "Do local de instalação do extintor",
                                        "Da etiquetagem de manutenção"
                                    ].map((item, index) => (
                                        <li key={index} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 border border-border">
                                            <ShieldCheck className="w-5 h-5 text-secondary flex-shrink-0 mt-0.5" />
                                            <span className="text-sm font-medium text-gray-700">{item}</span>
                                        </li>
                                    ))}
                                </ul>

                                <div className="bg-accent/50 p-6 rounded-xl border border-secondary/20">
                                    <h4 className="font-semibold text-primary mb-2 flex items-center gap-2">
                                        <FileText className="w-5 h-5 text-secondary" />
                                        Âmbito da manutenção
                                    </h4>
                                    <p className="text-sm text-muted-foreground mb-4">
                                        A <strong>Medisigma</strong> é uma empresa especializada, com instalações técnicas equipadas para a execução do Serviço de Manutenção de Extintores segundo a <strong>NP 4413:2019</strong>. O âmbito técnico e a certificação aplicáveis ao prestador devem ser confirmados na proposta.
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Confirme os equipamentos abrangidos, as intervenções previstas, os relatórios a entregar e as situações que exigem substituição ou avaliação adicional.
                                    </p>
                                </div>


                            </div>

                            <div className="space-y-6 sticky top-24">
                                <Image
                                    src="/images/uploads/seloextintores.jpg"
                                    alt="Selo de manutenção de extintores"
                                    width={500}
                                    height={224}
                                    sizes="(max-width: 767px) calc(100vw - 80px), (max-width: 1023px) calc(100vw - 128px), 552px"
                                    className="rounded-xl shadow-lg border border-border w-full object-cover"
                                    loading="lazy"
                                />
                                <div className="bg-primary text-primary-foreground p-8 rounded-xl relative overflow-hidden">
                                    <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-secondary/20 rounded-full blur-2xl"></div>
                                    <h3 className="text-xl font-bold mb-4 relative z-10">Precisa de ajuda?</h3>
                                    <p className="mb-6 opacity-90 relative z-10">
                                        Não deixe a segurança da sua empresa ao acaso. Fale com os nossos especialistas.
                                    </p>
                                    <a href="#cta-section" className="inline-block w-full bg-white text-primary font-bold py-3 px-6 rounded-lg text-center hover:bg-gray-100 transition-colors relative z-10">
                                        Falar com Especialista
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* CTA Section */}
        <ServiceMediaSection id="extintores" />

                <section id="cta-section" className="relative z-10 bg-secondary py-16 md:py-20 mx-4 md:mx-8 rounded-3xl mb-8">
                    <div className="container mx-auto px-6 md:px-8 max-w-5xl">
                        <div className="grid lg:grid-cols-2 gap-12 items-center">
                            <div className="text-white">
                                <h2 className="text-2xl md:text-4xl font-bold mb-4 md:mb-6">
                                    Agende a Manutenção Hoje
                                </h2>
                                <p className="text-base md:text-lg text-primary-foreground/90 max-w-3xl mx-auto mb-8">
                                    Indique o número e o tipo de equipamentos para preparar a proposta.
                                </p>

                                <div className="space-y-4 mb-8 text-blue-100">
                                    <div className="flex items-center space-x-3">
                                        <CheckCircle className="w-5 h-5 text-white" />
                                        <span>Resposta em até 48 horas úteis</span>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        <CheckCircle className="w-5 h-5 text-white" />
                                        <span>Deslocação incluída na zona centro</span>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        <CheckCircle className="w-5 h-5 text-white" />
                                        <span>Relatório técnico detalhado</span>
                                    </div>
                                </div>

                                <div className="flex flex-col sm:flex-row gap-4">
                                    <ContactLink type="whatsapp"
                                        href={`https://wa.me/${siteConfig.links.whatsapp}?text=Olá%2C%20gostaria%20de%20saber%20mais%20sobre%20a%20manutenção%20de%20extintores.`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="bg-white text-secondary px-8 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                                    >
                                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.515z" />
                                        </svg>
                                        WhatsApp
                                    </ContactLink>
                                    <ContactLink href="tel:241331504" type="phone" pagina="Serviço Manutenção Extintores" className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-secondary transition-colors text-center">
                                        241 331 504
                                    </ContactLink>
                                </div>
                            </div>

                            <ContactForm proposal
                acceptMediaIntent
                                pagina="Manutenção de Extintores"
                                serviceKey="manutencao-extintores"
                                fonte="servicos/manutencao-extintores"
                                servicoDefault="Manutenção de Extintores"
                            />
                        </div>
                    </div>
                </section>
            </main>
        </>
    );
} 
