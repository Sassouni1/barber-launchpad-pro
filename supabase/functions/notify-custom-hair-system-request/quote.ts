export const QUOTE_WARNING = 'QUOTE REQUEST ONLY — DO NOT PRODUCE OR SHIP. Barber Launch will review and approve the quote first.';
export type QuoteRequest = { id: string; user_id: string; request_type: string; description: string; hair_length?: string | null; base_details?: string | null; color?: string | null; curl_or_wave?: string | null; needed_by?: string | null; contact_name?: string | null; contact_email?: string | null; contact_phone?: string | null };
export const escapeHtml = (value: unknown) => String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function buildQuoteEmail(request: QuoteRequest, member: { name: string; email: string; phone: string }) {
 const rows = [
  ['Request ID',request.id], ['Member name',member.name],['Member account email',member.email],['Member account phone',member.phone],
  ['Submitted contact name',request.contact_name],['Submitted contact email',request.contact_email],['Submitted contact phone',request.contact_phone],
  ['Request type',request.request_type],['Hair length',request.hair_length],['Base / size',request.base_details],['Color',request.color],['Curl or wave',request.curl_or_wave],['Needed by',request.needed_by],['Description',request.description],
 ];
 return `<html><body style="font-family:Arial,sans-serif;color:#111"><div style="border:4px solid #a00;padding:20px;font-size:22px;font-weight:bold">${QUOTE_WARNING}</div><h1>Custom hair system quote inquiry</h1><p>Outside standard system orders. No production order or shipping authorization is issued.</p><table>${rows.map(([label,value])=>`<tr><th style="text-align:left;vertical-align:top;padding:8px">${escapeHtml(label)}</th><td style="white-space:pre-wrap;padding:8px">${escapeHtml(value || 'Not provided')}</td></tr>`).join('')}</table></body></html>`;
}
export type DeliveryStatus = 'pending' | 'sending' | 'sent' | 'failed' | 'uncertain';
export type DeliveryResult = { ok: true; messageId: string | null } | { ok: false; safeRetry: boolean };
export interface DeliveryStore { claim(): Promise<string>; finish(status: DeliveryStatus, messageId: string | null): Promise<void> }
export async function deliverOnce(store: DeliveryStore, send: () => Promise<DeliveryResult>): Promise<DeliveryStatus> {
 const claim=await store.claim();
 if(claim!=='claimed') return ['sent','sending','uncertain'].includes(claim) ? claim as DeliveryStatus : 'pending';
 let status: DeliveryStatus='uncertain'; let id: string | null=null;
 try { const r=await send(); if(r.ok){ status='sent';id=r.messageId; } else status=r.safeRetry?'failed':'uncertain'; } catch { /* transport throws are ambiguous; never release the claim for retry */ }
 await store.finish(status,id);
 return status;
}
