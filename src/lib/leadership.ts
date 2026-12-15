import { organizationId } from './organization';
import { siteConfig } from './site';

export const aboutUrl = siteConfig.url + 'sobre-nos/';

export const directors = [
  {
    id: 'ana-simoes',
    name: 'Ana Simões',
    jobTitle: 'Co-CEO',
    linkedin: 'https://www.linkedin.com/in/analbesimoes/',
    bio: 'Licenciada em Gestão de Recursos Humanos e mestre em Ciências do Trabalho e Relações Laborais, Ana Simões trabalha na área dos recursos humanos desde 2012 e na coordenação pedagógica da formação desde 2017.',
  },
  {
    id: 'rui-simoes',
    name: 'Rui Simões',
    jobTitle: 'Co-CEO',
    linkedin: 'https://pt.linkedin.com/in/rui-sim%C3%B5es-4a29333b0',
    bio: 'Rui Simões tem mais de uma década de experiência no setor da saúde e segurança no trabalho. Desde 2022, é sócio-gerente do Grupo Medisigma, Lda., em conjunto com a mulher, Ana Simões.',
  },
] as const;

export function directorSchema(director: (typeof directors)[number]) {
  const url = aboutUrl + '#' + director.id;
  return {
    '@type': 'Person' as const,
    '@id': url,
    url,
    name: director.name,
    jobTitle: director.jobTitle,
    worksFor: { '@id': organizationId },
    sameAs: [director.linkedin],
  };
}
