export type LeadKind = 'service_request' | 'resource_request';
export type NotificationStatus = 'pending' | 'sending' | 'sent' | 'failed' | 'uncertain';
export interface LeadSubmission {
  submissionId: string;
  payloadHash: string;
  leadKind: LeadKind;
  empresa: string;
  nome?: string;
  localidade?: string;
  tipo_instalacao?: string;
  concelho?: string;
  nif?: string;
  numero_trabalhadores?: number | null;
  numero_estabelecimentos?: number | null;
  numero_extintores?: number | null;
  telefone: string;
  email: string;
  servico: string;
  mensagem: string;
  pagina: string;
  url: string;
  fonte: string;
  serviceKey?: string;
  companySector?: string;
  resourceId?: string;
  attribution: Record<string, unknown>;
}
export interface SubmissionReceipt {
  status: 'accepted' | 'duplicate' | 'conflict';
  submissionId: string;
  notificationStatus: NotificationStatus;
  createdAt?: string;
  contactId?: string;
}
export interface ContactClickInput {
  eventId: string;
  payloadHash: string;
  trustClass: 'untrusted_public';
  channel: 'phone' | 'email' | 'whatsapp';
  pagina: string;
  url: string;
  serviceKey?: string;
  companySector?: string;
  attribution: Record<string, unknown>;
}
export interface ClickReceipt { status: 'accepted' | 'duplicate' | 'conflict'; eventId: string }
export interface AnalyticsGroup { key: string; count: number }
export interface UntrustedContactTelemetry {
  clicks: number;
  legacyClicks: number;
  byChannel: AnalyticsGroup[];
  byPage: AnalyticsGroup[];
}
export interface LeadAnalytics {
  measurementVersion?: number;
  excludedRecords?: AnalyticsGroup[];
  priorityByService?: AnalyticsGroup[];
  submissions: number;
  serviceRequests: number;
  resourceRequests: number;
  byService: AnalyticsGroup[];
  bySector: AnalyticsGroup[];
  bySource: AnalyticsGroup[];
  byPage: AnalyticsGroup[];
  notifications: AnalyticsGroup[];
  resourcesByResource: AnalyticsGroup[];
  byEntryPage: AnalyticsGroup[];
  assistedArticles: AnalyticsGroup[];
  attributionStatus: AnalyticsGroup[];
  legacyUnattributed: { contacts: number };
  untrustedContactTelemetry: UntrustedContactTelemetry;
}
