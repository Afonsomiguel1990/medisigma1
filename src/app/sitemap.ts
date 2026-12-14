import { MetadataRoute } from 'next';
import { getAllPublishedPosts } from '@/lib/posts';
import { serviceMedia, locationMedia } from '@/lib/service-media';
import mediaPublication from '@/content/service-media-publication.json';
import { serviceAreas } from '@/lib/service-areas';
import { priorityServices } from '@/lib/technical-services';

export const dynamic = 'force-dynamic';

const baseUrl = 'https://www.medisigma.pt';
const aboutLastModified = new Date('2026-12-14T00:00:00.000Z');
const qualityPolicyPublished = new Date('2026-11-18T00:00:00.000Z');
const bingLastModified = new Date('2026-10-16T00:00:00.000Z');
const bingUpdatedPaths = new Set([
  '/signalsigma/', '/servicos/seguranca-no-trabalho/',
  '/blog/medicina-trabalho-exames-obrigatorios/', '/blog/tipos-extintores-classes-fogo-portugal/',
]);
const acquisitionLastModified = new Date('2026-11-18T00:00:00.000Z');
const acquisitionPaths = new Set([
  ...Object.keys(serviceAreas).map(key => `/${key}/`),
  ...priorityServices.map(service => `/servicos/${service.key}/`),
  '/', '/blog/', '/contact/', '/servicos/', '/setores/industria/', '/setores/hotelaria-alojamento/', '/pedir-proposta/',
]);
const staticLastModified = new Date('2026-05-13T00:00:00.000Z');
const controloPragasLastModified = new Date('2026-05-13T22:58:43.000Z');
const restaurantTestimonialLastModified = new Date('2026-09-08T00:00:00.000Z');
const restaurantOpeningSectionLastModified = new Date('2026-11-26T19:45:50Z');
const legionellaLastModified = new Date('2026-12-14T00:00:00.000Z');
const editorialLastModified = new Date('2026-09-14T00:00:00.000Z');
const fctLastModified = new Date('2026-12-11T00:00:00.000Z');
const mediaLastModified = mediaPublication.publishedAt ? new Date(mediaPublication.publishedAt) : null;
const mediaPaths = new Set([
  ...Object.values(serviceMedia).map(entry => entry.servicePath),
  ...Object.keys(locationMedia).map(city => `/${city}/`),
  '/abrantes/',
]);
const editorialPaths = new Set([
  '/servicos/medicina-no-trabalho/', '/servicos/legionella/', '/servicos/seguranca-no-trabalho/',
  '/servicos/formacao-certificada/', '/servicos/manutencao-extintores/', '/servicos/seguranca-incendios/',
  '/lisboa/', '/santarem/', '/abrantes/', '/tomar/', '/torres-novas/', '/entroncamento/', '/rio-maior/',
  '/coimbra/', '/castelo-branco/', '/covilha/', '/fatima/', '/leiria/', '/portalegre/', '/cookies/',
]);

function route(
  path: string,
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'],
  priority: number,
  lastModified: Date = staticLastModified,
): MetadataRoute.Sitemap[number] {
  const modified = bingUpdatedPaths.has(path) ? bingLastModified : acquisitionPaths.has(path) ? acquisitionLastModified : editorialPaths.has(path) ? editorialLastModified : lastModified;
  const pageMediaDates = Object.values(serviceMedia)
    .filter(entry => entry.servicePath === path && entry.video?.publishedAt)
    .map(entry => new Date(entry.video!.publishedAt!).getTime());
  const latestMediaDate = mediaPaths.has(path) && mediaLastModified ? mediaLastModified.getTime() : 0;
  return {
    url: `${baseUrl}${path}`,
    lastModified: new Date(Math.max(lastModified.getTime(), modified.getTime(), latestMediaDate, ...pageMediaDates)),
    changeFrequency,
    priority,
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let blogRoutes: MetadataRoute.Sitemap = [];
  let blogIndexLastModified = acquisitionLastModified;
  try {
    const posts = await getAllPublishedPosts();
    for (const post of posts) {
      const published = new Date(post.published_at || post.created_at);
      if (published > blogIndexLastModified) blogIndexLastModified = published;
    }
    blogRoutes = posts.map((post) => ({
      url: `${baseUrl}/blog/${post.slug}/`,
      lastModified: new Date(Math.max(new Date(post.updated_at || post.published_at || post.created_at).getTime(), bingUpdatedPaths.has(`/blog/${post.slug}/`) ? bingLastModified.getTime() : 0)),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }));
  } catch (error) {
    console.error('Erro ao gerar sitemap dos posts:', error);
  }

  const mainRoutes: MetadataRoute.Sitemap = [
    route('/', 'monthly', 1.0),
    route('/sobre-nos/', 'monthly', 0.8, aboutLastModified),
    route('/politica-da-qualidade/', 'yearly', 0.7, qualityPolicyPublished),
    route('/servicos/', 'monthly', 0.9),
    route('/setores/industria/', 'monthly', 0.8),
    route('/setores/hotelaria-alojamento/', 'monthly', 0.8),
    route('/blog/', 'weekly', 0.8, blogIndexLastModified),
    route('/contact/', 'monthly', 0.7, new Date('2026-10-01T00:00:00.000Z')),
    route('/pedir-proposta/', 'monthly', 0.8, new Date('2026-10-01T00:00:00.000Z')),
    route('/recrutamento/', 'monthly', 0.7),
    route('/casos-de-sucesso/', 'monthly', 0.7),
    route('/testemunhos/', 'monthly', 0.7, restaurantTestimonialLastModified),
    route('/signalsigma/', 'monthly', 0.7),
  ];

  const serviceRoutes: MetadataRoute.Sitemap = [
    route('/servicos/medicina-no-trabalho/', 'monthly', 0.8, restaurantTestimonialLastModified),
    route('/servicos/seguranca-no-trabalho/', 'monthly', 0.8, restaurantTestimonialLastModified),
    route('/servicos/seguranca-alimentar/', 'monthly', 0.8, restaurantOpeningSectionLastModified),
    route('/servicos/formacao-certificada/', 'monthly', 0.8, fctLastModified),
    route('/servicos/psicologia/', 'monthly', 0.8),
    route('/servicos/controlo-pragas/', 'monthly', 0.8, controloPragasLastModified),
    route('/servicos/seguranca-incendios/', 'monthly', 0.8),
    route('/servicos/legionella/', 'monthly', 0.8, legionellaLastModified),
    route('/servicos/ruido-ocupacional/', 'monthly', 0.8),
    route('/servicos/medicina-desportiva/', 'monthly', 0.8),
    route('/servicos/nutricao/', 'monthly', 0.8),
    route('/servicos/manutencao-extintores/', 'monthly', 0.8),
  ];

  const supportRoutes: MetadataRoute.Sitemap = [
    route('/ferramentas/simulador-caixas-primeiros-socorros/', 'monthly', 0.7),
    route('/ferramentas/simulador-fundo-compensacao-trabalho/', 'monthly', 0.7, fctLastModified),
    route('/jogos/sigma-quest/', 'monthly', 0.5),
    route('/newsletter/', 'monthly', 0.5),
    route('/faqs/', 'monthly', 0.5),
    route('/faqs/legionella/', 'monthly', 0.6),
    route('/faqs/manutencao-extintores/', 'monthly', 0.6),
    route('/politica-de-privacidade/', 'monthly', 0.3),
    route('/termos-e-condicoes/', 'monthly', 0.3),
    route('/cookies/', 'monthly', 0.3),
    route('/resolucao-litigios/', 'monthly', 0.3),
    route('/livro-reclamacoes/', 'monthly', 0.3),
  ];

  const locationRoutes: MetadataRoute.Sitemap = [
    route('/lisboa/', 'monthly', 0.8),
    route('/covilha/', 'monthly', 0.8),
    route('/abrantes/', 'monthly', 0.8),
    route('/santarem/', 'monthly', 0.8),
    route('/rio-maior/', 'monthly', 0.8),
    route('/castelo-branco/', 'monthly', 0.8),
    route('/coimbra/', 'monthly', 0.8),
    route('/tomar/', 'monthly', 0.8),
    route('/torres-novas/', 'monthly', 0.8),
    route('/entroncamento/', 'monthly', 0.8),
    route('/portalegre/', 'monthly', 0.8),
    route('/leiria/', 'monthly', 0.8),
    route('/fatima/', 'monthly', 0.8),
  ];

  return [
    ...mainRoutes,
    ...serviceRoutes,
    ...locationRoutes,
    ...supportRoutes,
    ...blogRoutes,
  ];
}
