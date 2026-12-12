'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { AnalyticsGroup, LeadAnalytics } from '@/lib/leads/types';
import { priorityServices } from '@/lib/technical-services';
import { groupAcquisitionPages } from '@/lib/analytics/page-groups';
const dateInput = (date: Date) => date.toISOString().slice(0,10);
const labels: Record<string, string> = { unknown: 'Sem atribuição', partial: 'Atribuição parcial', pending: 'A aguardar', pending_intervention: 'Aguardar intervenção', sending: 'A enviar', sent: 'Enviada', failed: 'Falhou', uncertain: 'Entrega incerta', phone: 'Telefone', email: 'Email', whatsapp: 'WhatsApp' };
function Breakdown({ title, rows }: { title: string; rows: AnalyticsGroup[] }) {
  return <section className="rounded-lg border p-5"><h2 className="text-lg font-semibold mb-4">{title}</h2>{rows.length ? <table className="w-full text-sm"><thead><tr className="border-b text-left"><th className="pb-2">Origem</th><th className="pb-2 text-right">Total</th></tr></thead><tbody>{rows.map(row => <tr key={row.key} className="border-b last:border-0"><td className="py-2 break-all">{labels[row.key] || row.key}</td><td className="py-2 text-right tabular-nums">{row.count}</td></tr>)}</tbody></table> : <p className="text-sm text-muted-foreground">Sem registos neste período.</p>}</section>;
}
export default function AdminAnalyticsPage() {
  const [from, setFrom] = useState(dateInput(new Date(Date.now() - 28 * 86400000)));
  const [to, setTo] = useState(dateInput(new Date(Date.now() - 86400000)));
  const [data, setData] = useState<LeadAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    const abort = new AbortController();
    setLoading(true); setError(''); setData(null);
    const end = new Date(`${to}T00:00:00Z`); end.setUTCDate(end.getUTCDate()+1);
    if (!from || !to || !Number.isFinite(end.getTime())) { setError('Escolha as datas.'); setLoading(false); return; }
    fetch(`/api/admin/analytics?from=${encodeURIComponent(`${from}T00:00:00Z`)}&to=${encodeURIComponent(end.toISOString())}`, { signal: abort.signal, cache: 'no-store' })
      .then(async response => { const result = await response.json(); if (!response.ok) throw new Error(result.error || 'Não foi possível carregar os dados.'); return result as LeadAnalytics; })
      .then(setData).catch(e => { if (!abort.signal.aborted) setError(e instanceof Error ? e.message : 'Não foi possível carregar os dados.'); })
      .finally(() => { if (!abort.signal.aborted) setLoading(false); });
    return () => abort.abort();
  }, [from,to]);
  return <main className="px-8 py-16"><div className="mb-8"><h1 className="text-3xl font-bold mb-3">Pedidos e contactos</h1><p className="text-muted-foreground">Pedidos guardados por período. A atribuição começa quando existe consentimento e pode ser parcial.</p><Link className="inline-block mt-3 underline" href="/admin/forms/">Consultar formulários</Link></div>
    <div className="flex flex-wrap gap-5 mb-8"><label className="text-sm">De<input className="ml-3 rounded border p-2" type="date" value={from} onChange={e => setFrom(e.target.value)} /></label><label className="text-sm">Até<input className="ml-3 rounded border p-2" type="date" value={to} onChange={e => setTo(e.target.value)} /></label><p className="text-sm self-center text-muted-foreground">Dias em UTC. Máximo de 366 dias.</p></div>
    {loading && <p role="status">A carregar dados...</p>}{error && <p role="alert" className="rounded border border-red-300 p-4 text-red-700">{error}</p>}
    {data && <><div className="grid gap-4 sm:grid-cols-3 mb-8">{[['Pedidos de serviço',data.serviceRequests],['Pedidos de recurso',data.resourceRequests],['Total de pedidos',data.submissions]].map(([label,count]) => <div key={label} className="rounded-lg border p-5"><p className="text-sm mb-2">{label}</p><p className="text-3xl font-semibold tabular-nums">{count}</p></div>)}</div>
      <section className="mb-8 rounded-lg border border-secondary p-5"><h2 className="text-xl font-semibold">Serviços prioritários</h2><p className="mt-3 text-sm">Pedidos confirmados pelo registo do site, mesmo sem consentimento para Analytics. Incluem pedidos ainda sem qualificação comercial. Careview, recrutamento e Sistema Volta ficam fora deste grupo quando identificados na página do pedido ou de entrada. Não dividir estes valores pelas sessões do GA4: a cobertura de medição é diferente.</p><div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{priorityServices.map(service => <div key={service.key}><p className="text-sm">{service.name}</p><p className="text-2xl font-semibold">{(data.priorityByService || data.byService).find(row => row.key === service.key)?.count || 0}</p></div>)}</div><p className="mt-5 text-sm">{(data.measurementVersion || 0) >= 2 ? 'Excluídos os registos explicitamente marcados como spam, teste ou candidatura. Os históricos sem serviço identificado continuam separados.' : 'A atualização da leitura de exclusões ainda não está ativa no backend. Os totais podem incluir testes ou spam classificado após a receção.'}</p>{Boolean(data.excludedRecords?.length) && <p className="mt-2 text-sm">Exclusões neste período: {data.excludedRecords!.map(row => `${row.key}: ${row.count}`).join('; ')}.</p>}</section>
      <p className="mb-6 text-sm">Contactos anteriores ou sem ligação ao novo sistema neste período: {data.legacyUnattributed.contacts}. Estes valores ficam separados dos pedidos acima.</p>
      <div className="mb-5 grid gap-5 md:grid-cols-2"><Breakdown title="Grupo da página de entrada" rows={groupAcquisitionPages(data.byEntryPage)} /><Breakdown title="Grupo da página do pedido" rows={groupAcquisitionPages(data.byPage)} /></div>
      <div className="grid gap-5 md:grid-cols-2"><Breakdown title="Pedidos de serviço: serviço" rows={data.byService}/><Breakdown title="Pedidos de serviço: setor de atividade" rows={data.bySector}/><Breakdown title="Pedidos de serviço: origem atribuída" rows={data.bySource}/><Breakdown title="Pedidos de serviço: página de entrada" rows={data.byEntryPage}/><Breakdown title="Pedidos de serviço: página do pedido" rows={data.byPage}/><Breakdown title="Pedidos de serviço: artigos visitados antes do pedido" rows={data.assistedArticles}/><Breakdown title="Pedidos de serviço: estado da atribuição" rows={data.attributionStatus}/><Breakdown title="Notificações" rows={data.notifications}/><Breakdown title="Pedidos de recurso por ficheiro" rows={data.resourcesByResource}/></div>
      <section className="mt-8 rounded-lg border border-amber-400 bg-amber-50 p-5 text-amber-950"><h2 className="text-xl font-semibold">Telemetria pública não verificada</h2><p className="mt-2 text-sm">Estes sinais podem ser enviados por qualquer cliente e não provam um clique ou contacto real. Não os use para decisões operacionais, financeiras ou comerciais.</p><p className="mt-4 text-3xl font-semibold tabular-nums">{data.untrustedContactTelemetry.clicks}</p><p className="text-sm">Sinais recentes; mais {data.untrustedContactTelemetry.legacyClicks} registos históricos sem ligação.</p><div className="mt-5 grid gap-5 md:grid-cols-2"><Breakdown title="Sinais por página" rows={data.untrustedContactTelemetry.byPage}/><Breakdown title="Sinais por canal" rows={data.untrustedContactTelemetry.byChannel}/></div></section>
      <p className="mt-6 text-sm text-muted-foreground">Cada artigo conta no máximo uma vez por pedido. Um pedido pode ter vários artigos anteriores.</p></>}
  </main>;
}
