-- Public contact events are forgeable telemetry, never trusted conversions.
begin;

alter table web.contact_click_events add column if not exists trust_class text;
update web.contact_click_events set trust_class = 'untrusted_public' where trust_class is null;
alter table web.contact_click_events alter column trust_class set default 'untrusted_public';
alter table web.contact_click_events alter column trust_class set not null;
alter table web.contact_click_events drop constraint if exists contact_click_events_trust_class_check;
alter table web.contact_click_events add constraint contact_click_events_trust_class_check check (trust_class = 'untrusted_public');
comment on table web.contact_click_events is
  'Untrusted public contact telemetry. Rows do not prove a browser click or completed contact.';
comment on column web.contact_click_events.trust_class is
  'Permanent source classification; public tracking routes may only create untrusted_public rows.';

create or replace function web.record_contact_click(p_input jsonb) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare v_id uuid := (p_input->>'eventId')::uuid; v_hash text; v_legacy uuid;
begin
  if v_id is null then raise exception 'eventId required'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('click:' || v_id::text, 0));
  select payload_hash into v_hash from web.contact_click_events where event_id = v_id;
  if found then
    return jsonb_build_object('status', case when v_hash = p_input->>'payloadHash' then 'duplicate' else 'conflict' end,'eventId',v_id);
  end if;
  insert into web.contact_click_events(event_id,payload_hash,trust_class,channel,page,service_key,company_sector,attribution)
  values(v_id,p_input->>'payloadHash','untrusted_public',p_input->>'channel',coalesce(nullif(regexp_replace(split_part(split_part(p_input->>'url','?',1),'#',1),'^https?://[^/]+',''),''),'/'),p_input->>'serviceKey',p_input->>'companySector',coalesce(p_input->'attribution','{}'::jsonb));
  case p_input->>'channel'
    when 'phone' then insert into public.phone_clicks(pagina,url) values(p_input->>'pagina',p_input->>'url') returning id into v_legacy;
    when 'email' then insert into public.email_clicks(pagina,url) values(p_input->>'pagina',p_input->>'url') returning id into v_legacy;
    when 'whatsapp' then insert into public.whatsapp_clicks(pagina,url) values(p_input->>'pagina',p_input->>'url') returning id into v_legacy;
    else raise exception 'Invalid channel';
  end case;
  update web.contact_click_events set legacy_id = v_legacy where event_id = v_id;
  return jsonb_build_object('status','accepted','eventId',v_id,'trustClass','untrusted_public');
end;
$$;

create or replace function web.get_lead_analytics(p_from timestamptz, p_to timestamptz) returns jsonb
language plpgsql stable security invoker set search_path = '' as $$
declare v_result jsonb;
begin
  if p_from is null or p_to is null or p_to <= p_from or p_to > p_from + interval '366 days' then
    raise exception 'Invalid analytics interval';
  end if;
  with classified as (
    select l.*, case
      when exists(select 1 from web.public_intake i where i.submission_id=l.submission_id and i.state='spam')
        or exists(select 1 from web.contacts c where c.id=l.contact_id and lower(coalesce(c.status,''))='spam') then 'spam'
      when coalesce(l.source,'') ~* '^(test|teste|e2e|qa)([:/_-]|$)'
        or exists(select 1 from web.contacts c where c.id=l.contact_id and lower(coalesce(c.status,'')) in ('test','teste','testing')) then 'test'
      when coalesce(l.page,'') ~* '(recrutamento|candidatura)' then 'recruitment'
      else null end as exclusion
    from web.lead_submissions l where l.created_at >= p_from and l.created_at < p_to
  ),
  all_leads as (select * from classified where exclusion is null),
  leads as (select * from all_leads where lead_kind = 'service_request'),
  untrusted_clicks as (select * from web.contact_click_events where trust_class = 'untrusted_public' and created_at >= p_from and created_at < p_to)
  select jsonb_build_object(
    'measurementVersion',3,
    'priorityByService',(select coalesce(jsonb_agg(to_jsonb(g)),'[]') from (
      select service_key as key,count(*) as count from leads
      where service_key in ('legionella','radao','ruido-ocupacional','qualidade-do-ar-interior','manutencao-extintores','seguranca-alimentar')
        and concat_ws('|',page,attribution->>'entry_path') !~* '(careview[.]medisigma[.]pt|sistema-volta|recrutamento)'
      group by 1 order by 2 desc,1) g),
    'excludedRecords',(select coalesce(jsonb_agg(to_jsonb(g)),'[]') from (select exclusion as key,count(*) as count from classified where exclusion is not null group by 1 order by 1) g),
    'submissions',(select count(*) from all_leads),
    'serviceRequests',(select count(*) from leads where lead_kind = 'service_request'),
    'resourceRequests',(select count(*) from all_leads where lead_kind = 'resource_request'),
    'byService',(select coalesce(jsonb_agg(to_jsonb(g)),'[]') from (select coalesce(nullif(service_key,''),'unknown') as key,count(*) as count from leads group by 1 order by 2 desc,1) g),
    'bySector',(select coalesce(jsonb_agg(to_jsonb(g)),'[]') from (select coalesce(company_sector,'unknown') as key,count(*) as count from leads group by 1 order by 2 desc,1) g),
    'bySource',(select coalesce(jsonb_agg(to_jsonb(g)),'[]') from (select coalesce(attribution->>'source','unknown') as key,count(*) as count from leads group by 1 order by 2 desc,1) g),
    'byPage',(select coalesce(jsonb_agg(to_jsonb(g)),'[]') from (select page as key,count(*) as count from leads group by 1 order by 2 desc,1) g),
    'notifications',(select coalesce(jsonb_agg(to_jsonb(g)),'[]') from (select case when notification_status = 'sending' and notification_started_at < now() - interval '2 minutes' then 'uncertain' when notification_status = 'pending' and created_at < now() - interval '2 minutes' then 'pending_intervention' else notification_status end as key,count(*) as count from all_leads group by 1 order by 2 desc,1) g),
    'byEntryPage',(select coalesce(jsonb_agg(to_jsonb(g)),'[]') from (select coalesce(attribution->>'entry_path','unknown') as key,count(*) as count from leads group by 1 order by 2 desc,1) g),
    'attributionStatus',(select coalesce(jsonb_agg(to_jsonb(g)),'[]') from (select coalesce(attribution->>'status','unknown') as key,count(*) as count from leads group by 1 order by 2 desc,1) g),
    'assistedArticles',(select coalesce(jsonb_agg(to_jsonb(g)),'[]') from (select article as key,count(distinct submission_id) as count from leads cross join lateral jsonb_array_elements_text(case when jsonb_typeof(attribution->'assisted_article_paths') = 'array' then attribution->'assisted_article_paths' else '[]'::jsonb end) article group by 1 order by 2 desc,1) g),
    'legacyUnattributed',jsonb_build_object(
      'contacts',(select count(*) from web.contacts c where c.created_at >= p_from and c.created_at < p_to and not exists(select 1 from web.lead_submissions l where l.contact_id = c.id))),
    'resourcesByResource',(select coalesce(jsonb_agg(to_jsonb(g)),'[]') from (select coalesce(resource_id,'unknown') as key,count(*) as count from all_leads where lead_kind = 'resource_request' group by 1 order by 2 desc,1) g),
    'untrustedContactTelemetry',jsonb_build_object(
      'clicks',(select count(*) from untrusted_clicks),
      'legacyClicks',(select count(*) from (select id,created_at,'phone' channel from public.phone_clicks union all select id,created_at,'email' from public.email_clicks union all select id,created_at,'whatsapp' from public.whatsapp_clicks) c where c.created_at >= p_from and c.created_at < p_to and not exists(select 1 from web.contact_click_events e where e.legacy_id = c.id and e.channel = c.channel)),
      'byPage',(select coalesce(jsonb_agg(to_jsonb(g)),'[]') from (select page as key,count(*) as count from untrusted_clicks group by 1 order by 2 desc,1) g),
      'byChannel',(select coalesce(jsonb_agg(to_jsonb(g)),'[]') from (select channel as key,count(*) as count from untrusted_clicks group by 1 order by 2 desc,1) g))
  ) into v_result;
  return v_result;
end;
$$;

revoke all on function web.record_contact_click(jsonb), web.get_lead_analytics(timestamptz,timestamptz) from public, anon, authenticated;
grant execute on function web.record_contact_click(jsonb), web.get_lead_analytics(timestamptz,timestamptz) to service_role;
commit;
