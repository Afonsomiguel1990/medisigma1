import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { NextRequest } from "next/server";
import { GET as getHtmlRepresentation } from "../src/app/api/agent-html/[[...path]]/route";
import { GET as getMarkdownRepresentation } from "../src/app/api/agent-markdown/[[...path]]/route";
import {
  appendVaryAccept,
  HTML_MEDIA_TYPE,
  MARKDOWN_MEDIA_TYPE,
  negotiatePublicRepresentation,
} from "../src/lib/content-negotiation";
import { directors, directorSchema } from "../src/lib/leadership";
import { htmlToMarkdown } from "../src/lib/markdown";
import {
  MEDISIGMA,
  MEDISIGMA_POSTAL_ADDRESS,
  organizationId,
  organizationAndWebsiteJsonLd,
  serviceIdentity,
} from "../src/lib/organization";
import {
  canonicalTrailingSlashPath,
  isNegotiablePublicPath,
  isSafeBlogPath,
  ORIGINAL_PATH_HEADER,
  REPRESENTATION_SOURCE_HEADER,
  VALID_SERVICE_SLUGS,
} from "../src/lib/public-routes";
import { middleware } from "../src/middleware";
import { RESOURCES } from '../src/lib/resources/catalog';

test("service identifiers share one provider and use canonical public URLs", () => {
  for (const slug of VALID_SERVICE_SLUGS) {
    const identity = serviceIdentity(slug);
    const url = "https://www.medisigma.pt/servicos/" + slug + "/";
    assert.equal(identity.url, url);
    assert.equal(identity["@id"], url + "#service");
    assert.equal(identity.provider["@id"], organizationId);
    assert.equal(identity["@type"], "Service");
  }
});

test("robots keeps private routes excluded and points crawlers to the public sitemap", async () => {
  const robots = await readFile("public/robots.txt", "utf8");
  const rules = robots.split(/\r?\n/).map(line => line.split("#")[0].trim()).filter(Boolean);
  assert.ok(rules.includes("Sitemap: https://www.medisigma.pt/sitemap.xml"));
  for (const path of ["/admin", "/estatisticas", "/cv/", "/api/cv/"]) {
    assert.ok(rules.includes("Disallow: " + path));
  }
  for (const rule of rules) assert.match(rule, /^(User-agent|Allow|Disallow|Sitemap):/i);
});

test('retired business pages redirect to their equivalent and removed pages stay out of the index', async () => {
  const redirects = [
    ['/medicina_trabalho.php', '/servicos/medicina-no-trabalho/'],
    ['/hig_seg_trabalho.php', '/servicos/seguranca-no-trabalho/'],
    ['/controlo_haccp.php', '/servicos/seguranca-alimentar/'],
    ['/extintores_manutencao_carreteis.php', '/servicos/seguranca-incendios/'],
    ['/bolsa_recrutamento.php', '/recrutamento/'],
    ['/consulta_comercial.php', '/pedir-proposta/'],
  ];
  for (const [path, destination] of redirects) {
    for (const method of ['GET', 'HEAD']) {
      const response = await middleware(new NextRequest(`https://www.medisigma.pt${path}?utm_source=bing`, { method }));
      assert.equal(response.status, 301, path);
      assert.equal(response.headers.get('Location'), `https://www.medisigma.pt${destination}?utm_source=bing`);
    }
  }
  for (const path of [
    '/envia_comercial.php', '/epi.php', '/higienizacao.php', '/the-goonies-1985-web-1080p-magnet-link/',
    '/servicos/radao/', '/servicos/qualidade-do-ar-interior/', '/blog/o-que-e-o-radao/',
    '/blog/radao-o-inimigo-invisivel-na-sua-empresa/', '/blog/qualidade-do-ar-interior-como-avaliar/',
  ]) {
    for (const accept of ['text/html', 'text/markdown']) {
      const response = await middleware(new NextRequest(`https://www.medisigma.pt${path}`, { headers: { Accept: accept } }));
      assert.equal(response.status, 410, path);
      assert.equal(response.headers.get('Location'), null);
      assert.match(response.headers.get('X-Robots-Tag') || '', /noindex/);
      assert.match(await response.text(), /410: Página removida/);
    }
  }
  for (const path of ['/config.php', '/wp-admin/', '/unknown.php']) {
    const response = await middleware(new NextRequest(`https://www.medisigma.pt${path}`));
    assert.equal(response.status, 404, path);
    assert.equal(response.headers.get('Location'), null);
  }
});

test('resource routes normalize only known slugs and stay outside the sitemap', async () => {
  assert.equal(canonicalTrailingSlashPath('/recursos'), '/recursos/');
  for (const { slug } of RESOURCES) assert.equal(canonicalTrailingSlashPath(`/recursos/${slug}`), `/recursos/${slug}/`);
  assert.equal(canonicalTrailingSlashPath('/recursos/unknown'), null);
  const sitemapSource = await readFile('src/app/sitemap.ts', 'utf8');
  assert.ok(!sitemapSource.includes('/recursos'));
  for (const file of ['src/app/recursos/page.tsx', 'src/app/recursos/[slug]/page.tsx']) assert.match(await readFile(file, 'utf8'), /index:\s*false/);
});

test("Accept negotiation respects defaults, weights, wildcards and exclusions", async () => {
  const cases: Array<[string | null, string | null]> = [
    [null, HTML_MEDIA_TYPE],
    ["*/*", HTML_MEDIA_TYPE],
    ["text/html", HTML_MEDIA_TYPE],
    ["text/markdown", MARKDOWN_MEDIA_TYPE],
    ["text/html;q=0.8, text/markdown;q=1", MARKDOWN_MEDIA_TYPE],
    ["text/markdown;q=0.4, text/html;q=0.9", HTML_MEDIA_TYPE],
    ["text/markdown;q=0, text/*;q=0.8", HTML_MEDIA_TYPE],
    ["text/html;q=0, */*;q=0.8", MARKDOWN_MEDIA_TYPE],
    ["text/*;q=0, text/markdown;q=0.7", MARKDOWN_MEDIA_TYPE],
    ["text/markdown, text/html", MARKDOWN_MEDIA_TYPE],
    ["application/json", null],
    ["text/html;q=0, text/markdown;q=0", null],
  ];

  for (const [accept, expected] of cases) {
    assert.equal(negotiatePublicRepresentation(accept), expected, accept || "absent");
  }
});

test("Vary preserves existing values and adds Accept only once", async () => {
  const headers = new Headers({
    Vary: "RSC, Next-Router-State-Tree, Accept-Encoding",
  });
  appendVaryAccept(headers);
  appendVaryAccept(headers);

  assert.equal(
    headers.get("Vary"),
    "RSC, Next-Router-State-Tree, Accept-Encoding, Accept",
  );
});

test("public route classification only normalizes known pages", async () => {
  assert.equal(canonicalTrailingSlashPath("/contact"), "/contact/");
  assert.equal(canonicalTrailingSlashPath("/servicos/legionella"), "/servicos/legionella/");
  assert.equal(canonicalTrailingSlashPath("/does-not-exist"), null);
  assert.equal(canonicalTrailingSlashPath("/blog/unknown-slug"), null);

  assert.equal(isNegotiablePublicPath("/contact/"), true);
  assert.equal(isNegotiablePublicPath("/does-not-exist"), true);
  assert.equal(isNegotiablePublicPath("/api/contact"), false);
  assert.equal(isNegotiablePublicPath("/admin/blog"), false);
  assert.equal(isNegotiablePublicPath("/estatisticas/"), false);
  assert.equal(isNegotiablePublicPath("/llms.txt"), false);
  assert.equal(isNegotiablePublicPath("/sitemap.xml"), false);
  assert.equal(isSafeBlogPath("/blog/artigo-seguro/"), true);
  assert.equal(isSafeBlogPath("/blog/../admin"), false);
});

test("HTML transformation removes executable and navigation chrome", async () => {
  const markdown = htmlToMarkdown(`<!doctype html>
    <html><head><title>Página de Teste</title><style>.hidden{}</style><script>alert(1)</script></head>
    <body><header>Navegação global</header><nav>Menu</nav><main>
      <h1>Conteúdo principal</h1><p>Texto útil com <a href="/contact/">contacto</a>.</p>
      <svg><text>Ícone interno</text></svg><form><label>Segredo</label><input /></form>
      <section data-agent-ignore><h2>Ignorar esta secção</h2></section>
    </main><footer>Rodapé repetido</footer></body></html>`);

  assert.match(markdown, /^# Conteúdo principal/m);
  assert.match(markdown, /Texto útil com \[contacto\]\(\/contact\/\)/);
  assert.doesNotMatch(markdown, /alert|Navegação|Menu|Ícone|Segredo|Ignorar|Rodapé/);
});

test("middleware exposes the negotiated HTTP contract without redirecting unknown paths", async () => {
  const html = await middleware(
    new NextRequest("https://www.medisigma.pt/caminho-inexistente", {
      headers: { Accept: "text/html" },
    }),
  );
  assert.equal(html.status, 200);
  assert.equal(html.headers.get("Location"), null);
  assert.match(html.headers.get("Vary") || "", /(?:^|,\s*)Accept(?:,|$)/i);

  const markdown = await middleware(
    new NextRequest("https://www.medisigma.pt/contact/", {
      headers: { Accept: "text/markdown" },
    }),
  );
  assert.match(
    markdown.headers.get("x-middleware-rewrite") || "",
    /\/api\/agent-markdown\/contact\/$/,
  );
  assert.match(markdown.headers.get("Vary") || "", /Accept/i);

  const incompatible = await middleware(
    new NextRequest("https://www.medisigma.pt/", {
      headers: { Accept: "application/json" },
    }),
  );
  assert.equal(incompatible.status, 406);
  assert.match(incompatible.headers.get("Vary") || "", /Accept/i);

  const canonical = await middleware(
    new NextRequest("https://www.medisigma.pt/contact", {
      headers: { Accept: "text/html" },
    }),
  );
  assert.equal(canonical.status, 308);
  assert.equal(canonical.headers.get("Location"), "https://www.medisigma.pt/contact/");

  const canonicalWithQuery = await middleware(
    new NextRequest("https://www.medisigma.pt/contact?utm_source=agent", {
      headers: { Accept: "text/html" },
    }),
  );
  assert.equal(
    canonicalWithQuery.headers.get("Location"),
    "https://www.medisigma.pt/contact/?utm_source=agent",
  );

  const blocked = await middleware(
    new NextRequest("https://www.medisigma.pt/wp-admin", {
      headers: { Accept: "text/markdown" },
    }),
  );
  assert.equal(blocked.status, 404);
  assert.match(blocked.headers.get("Content-Type") || "", /^text\/markdown/);
  assert.match(blocked.headers.get("X-Robots-Tag") || "", /noindex/);
  assert.match(await blocked.text(), /sitemap\.xml/);

  const rsc = await middleware(
    new NextRequest("https://www.medisigma.pt/contact/", {
      headers: { Accept: "*/*", RSC: "1" },
    }),
  );
  assert.equal(rsc.headers.get("x-middleware-rewrite"), null);
  assert.equal(rsc.headers.get("x-middleware-next"), "1");

  const api = await middleware(
    new NextRequest("https://www.medisigma.pt/api/contact", {
      headers: { Accept: "text/markdown" },
    }),
  );
  assert.equal(api.headers.get("x-middleware-rewrite"), null);
  assert.equal(api.headers.get("Vary"), null);
});

test("representation handlers preserve status and emit recoverable Markdown 404s", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Request[] = [];
  const context = { params: Promise.resolve({ path: ["missing"] }) };

  try {
    globalThis.fetch = async (input, init) => {
      requests.push(new Request(input, init));
      return new Response(
        "<!doctype html><html><head><title>Não existe</title></head><body><h1>Não existe</h1></body></html>",
        {
          status: 404,
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            Vary: "RSC, Accept-Encoding",
          },
        },
      );
    };

    const request = new NextRequest(
      "https://www.medisigma.pt/api/agent-markdown/missing/",
      { headers: { [ORIGINAL_PATH_HEADER]: "/missing/" } },
    );
    const response = await getMarkdownRepresentation(request, context);

    assert.equal(response.status, 404);
    assert.match(response.headers.get("Content-Type") || "", /^text\/markdown/);
    assert.equal(response.headers.get("Vary"), "RSC, Accept-Encoding, Accept");
    assert.match(response.headers.get("CDN-Cache-Control") || "", /max-age=60/);
    assert.match(response.headers.get("X-Robots-Tag") || "", /noindex/);
    assert.match(await response.text(), /sitemap\.xml/);
    assert.equal(requests.length, 1);
    assert.equal(requests[0].headers.get(REPRESENTATION_SOURCE_HEADER), "1");
    assert.equal(requests[0].headers.get("Accept"), "text/html");

    globalThis.fetch = async () =>
      new Response(
        "<!doctype html><html><head><title>Removido</title></head><body><h1>Conteúdo removido</h1><p>Este conteúdo deixou de estar disponível.</p></body></html>",
        { status: 410, headers: { "Content-Type": "text/html" } },
      );

    const gone = await getMarkdownRepresentation(request, context);
    assert.equal(gone.status, 410);
    assert.match(await gone.text(), /^# Conteúdo removido/m);

    globalThis.fetch = async () =>
      new Response("<html><body><h1>404 visual</h1></body></html>", {
        status: 404,
        headers: { "Content-Type": "text/html", Vary: "RSC" },
      });
    const html = await getHtmlRepresentation(
      new NextRequest("https://www.medisigma.pt/api/agent-html/missing/", {
        headers: { [ORIGINAL_PATH_HEADER]: "/missing/" },
      }),
      context,
    );
    assert.equal(html.status, 404);
    assert.equal(html.headers.get("Vary"), "RSC, Accept");
    assert.match(html.headers.get("X-Robots-Tag") || "", /noindex/);
    assert.match(await html.text(), /404 visual/);

    const directInternal = await getMarkdownRepresentation(
      new NextRequest("https://www.medisigma.pt/api/agent-markdown/contact/"),
      { params: Promise.resolve({ path: ["contact"] }) },
    );
    assert.equal(directInternal.status, 404);
    assert.match(directInternal.headers.get("X-Robots-Tag") || "", /noindex/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("Organization and WebSite JSON-LD expose the complete public NAP", async () => {
  const graph = organizationAndWebsiteJsonLd["@graph"];
  const organization = graph.find((item) => item["@type"] === "Organization");
  const website = graph.find((item) => item["@type"] === "WebSite");

  assert.ok(organization);
  assert.ok(website);
  assert.equal(organization.name, "Grupo Medisigma");
  assert.equal(organization.legalName, MEDISIGMA.legalName);
  assert.equal(organization.foundingDate, "2022-03-11");
  assert.deepEqual(organization.brand, { "@type": "Brand", name: "Medisigma" });
  assert.equal("founder" in organization, false);
  assert.equal(website.publisher?.["@id"], organization["@id"]);
  const people = directors.map(directorSchema);
  assert.deepEqual(people.map(person => person.name), ["Ana Simões", "Rui Simões"]);
  for (const person of people) {
    assert.equal(person.jobTitle, "Co-CEO");
    assert.equal(person.worksFor["@id"], organization["@id"]);
    assert.match(person.sameAs[0], /^https:\/\/(www|pt)\.linkedin\.com\/in\//);
  }
  assert.equal(organization.email, MEDISIGMA.email);
  assert.equal(organization.telephone, MEDISIGMA.telephone);
  assert.equal(organization.address.streetAddress, MEDISIGMA.streetAddress);
  assert.equal(organization.address.postalCode, MEDISIGMA.postalCode);
  assert.equal(organization.contactPoint.email, MEDISIGMA.email);
  assert.deepEqual(organization.sameAs, [MEDISIGMA.linkedin]);
  assert.equal(MEDISIGMA_POSTAL_ADDRESS, "Zona Industrial, Via 2, Lote 5, 2200-293 Abrantes");
});

test("llms.txt follows the v2 heading and link-list structure", async () => {
  const llms = await readFile("public/llms.txt", "utf8");
  const lines = llms.split(/\r?\n/);
  const headings = lines.filter((line) => /^#{1,6}\s/.test(line));

  assert.equal(lines[0], "# Grupo Medisigma");
  assert.match(lines[2], /11 de março de 2022/);
  assert.match(lines[2], /Ana Simões e Rui Simões são os co-CEOs do Grupo Medisigma/);
  assert.match(llms, /A história da marca remonta a 2002/);
  assert.match(lines[2], /^> /);
  assert.ok(headings.some((line) => line === "## Serviços do Grupo Medisigma"));
  assert.ok(headings.every((line) => /^#(?:#)?\s/.test(line)));
  assert.match(llms, /Accept: text\/markdown/);
  assert.match(llms, /não realiza diagnóstico clínico/i);
  assert.match(llms, /não enviar dados clínicos/i);

  let section = "";
  const articles = new Set<string>();
  for (const line of lines) {
    if (/^##\s/.test(line)) {
      section = line;
      continue;
    }
    if (!section || !line.trim()) continue;
    if (section === "## Artigos do blog") {
      const match = line.match(/^- \[[^\]]+\]\((https:\/\/www\.medisigma\.pt\/blog\/[a-z0-9-]+\/)\)$/);
      assert.ok(match, line);
      assert.ok(!articles.has(match[1]), "duplicate blog link: " + match[1]);
      articles.add(match[1]);
    } else {
      assert.match(line, /^- \[[^\]]+\]\(https?:\/\/[^)]+\): /);
    }
  }
  assert.ok(articles.size > 0);
});
