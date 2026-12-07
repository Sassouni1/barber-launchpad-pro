import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from "../_shared/cors.ts";
import { z } from 'npm:zod@3';
import { relayCall, relayProbe, relayDefinitelyDidNotSend } from '../_shared/barberLaunchGhlRelay.ts';
import { KIT_ENROLLMENT_OFFERS, processKit, qualifyGhlKit } from './logic.ts';
import { GHL_RECOVERY_ORDER_IDS, ghlRecoveryAllowed, readGhlEvidence } from '../_shared/hairSystemKit/ghlEvidence.ts';
import { readStripeEvidence } from './readStripeEvidence.ts';
import { kitStorage } from './storage.ts';
import { hairSystemStripeKey } from '../_shared/hairSystemFulfillment.ts';
import { runManualKit } from '../_shared/hairSystemKit/manualServer.ts';
import { runManualIndividual } from '../_shared/hairSystemKit/manualIndividualServer.ts';
import { authorizeKitAdmin } from '../_shared/hairSystemKit/manual.ts';

const ManualAddress = z.object({ address1: z.string().min(1).max(120),
  address2: z.string().max(120), city: z.string().min(1).max(120), state: z.string().min(1).max(120),
  postal_code: z.string().min(5).max(10), country: z.string().length(2) }).strict();
const ManualBody = z.object({ action: z.enum(['manual_preview', 'manual_confirm']),
  request_key: z.string().uuid(), name: z.string().min(1).max(120),
  email: z.string().email().max(254), phone: z.string().min(10).max(40), shipping: ManualAddress,
  shipping_confirmed: z.literal(true), address_evidence: z.string().max(1000),
  reason: z.string().max(1000), kit_notes: z.string().max(2000),
  preview_token: z.string().regex(/^[a-f0-9]{64}$/).optional(), preview_expires: z.number().int().optional(),
  }).strict();
const IndividualBody = z.object({ action: z.enum(['individual_preview', 'individual_confirm']),
  request_key: z.string().uuid(), name: z.string().min(1).max(120),
  email: z.union([z.literal(''), z.string().email().max(254)]), phone: z.string().max(40),
  shipping: ManualAddress, item: z.string().min(1).max(240), variant: z.string().min(1).max(240),
  quantity: z.literal(1), supplier_cost_cents: z.number().int().min(0).max(1_000_000).nullable(),
  notes: z.string().max(2000), shipping_confirmed: z.literal(true),
  repeat_of_order_id: z.string().uuid().nullable(), repeat_confirmed: z.boolean(),
  preview_token: z.string().regex(/^[a-f0-9]{64}$/).optional(), preview_expires: z.number().int().optional(),
}).strict();
const Body = z.object({ action: z.enum(['diagnostics','dry_run','ghl_recovery_preview','ghl_recovery_confirm']),
  order_id: z.string().regex(/^[A-Za-z0-9_-]{1,128}$/).optional(), confirm: z.string().max(80).optional() }).strict();
const WebhookBody = z.object({ order_id: z.string().regex(/^[a-f0-9]{24}$/i) }).passthrough();
async function validWebhookToken(value: string | null, secret: string): Promise<boolean> {
  if (!value || !secret || value.length !== secret.length) return false;
  const expected = new TextEncoder().encode(secret);
  const actual = new TextEncoder().encode(value);
  if (actual.length !== expected.length) return false;
  // Avoid a content-dependent comparison for the shared webhook secret.
  const key = await crypto.subtle.importKey('raw', expected, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, actual));
  const self = new Uint8Array(await crypto.subtle.sign('HMAC', key, expected));
  let difference = 0;
  for (let i = 0; i < mac.length; i++) difference |= mac[i] ^ self[i];
  return difference === 0;
}
async function processGhlOrder(db: any, orderId: string, gate: { enabled: boolean; cutoff: string }) {
  const storage = kitStorage(db);
  return processKit(orderId, gate, {
    readFresh: id => readGhlEvidence(id), readFailureReason: 'fresh_ghl_reads_unavailable',
    ensureRow: storage.ensureRow, confirmVisible: storage.confirmVisible,
    reserve: storage.reserve, releaseBeforeSend: storage.releaseBeforeSend,
    send: async mail => {
      const response = await relayCall('send_email', { role: mail.role, to: mail.to, name: 'New Times Hair', subject: mail.subject, html: mail.html });
      return response.ok ? { ok: true, messageId: response.messageId } : { ok: false, safeRetry: relayDefinitelyDidNotSend(response.reason) };
    },
    finish: storage.finish,
  });
}
Deno.serve(async req => {
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return reply({ error: 'method_not_allowed' }, 405);
  const url = Deno.env.get('SUPABASE_URL'), anon = Deno.env.get('SUPABASE_ANON_KEY'), service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !anon || !service) return reply({ error: 'backend_unavailable' }, 503);
  const db = createClient(url, service);
  if (new URL(req.url).pathname.endsWith('/hair-system-kit/webhook')) {
    const secret = Deno.env.get('KIT_WEBHOOK_SECRET') ?? '';
    if (secret.length < 32) return reply({ error: 'webhook_not_configured' }, 503);
    if (!await validWebhookToken(req.headers.get('x-kit-webhook-token'), secret)) return reply({ error: 'unauthorized' }, 401);
    const body = WebhookBody.safeParse(await req.json().catch(() => null));
    if (!body.success) return reply({ error: 'invalid_request' }, 400);
    const { data: gate, error } = await db.from('hair_system_kit_activation').select('enabled,activation_cutoff').eq('singleton', true).maybeSingle();
    if (error || !gate) return reply({ error: 'activation_state_unavailable' }, 503);
    if (gate.enabled !== true) return reply({ status: 'inactive' });
    // A workflow trigger is only a hint. Fresh GHL order + transaction evidence
    // is the sole payment and purchase-address proof; Stripe is never consulted.
    const result = await processGhlOrder(db, body.data.order_id, { enabled: gate.enabled, cutoff: gate.activation_cutoff })
      .catch(() => ({ status: 'error' }));
    const temporaryFailure = result.status === 'error' ||
      (result.status === 'blocked' && 'reason' in result && ['fresh_ghl_reads_unavailable', 'supplier_page_visibility_unverified', 'supplier_delivery_not_attempted'].includes(result.reason ?? ''));
    return reply(result, temporaryFailure ? 503 : 200);
  }
  const userClient = createClient(url, anon);
  const authorization = await authorizeKitAdmin(req.headers.get('Authorization'),
    async token => { const { data, error } = await userClient.auth.getUser(token); return error ? null : data.user?.id ?? null; },
    async userId => { const { data, error } = await db.rpc('has_role', { _user_id: userId, _role: 'admin' }); return !error && data === true; });
  if (!authorization.ok) return reply({ error: authorization.status === 401 ? 'unauthorized' : 'forbidden' }, authorization.status);
  const rawBody = await req.json().catch(() => null);
  if (rawBody?.action === 'individual_preview' || rawBody?.action === 'individual_confirm') {
    const individual = IndividualBody.safeParse(rawBody);
    if (!individual.success) return reply({ error: 'invalid_individual_request' }, 400);
    try {
      const result = await runManualIndividual(db, individual.data.action === 'individual_preview' ? 'preview' : 'confirm', individual.data,
        { adminId: authorization.userId, secret: service, previewToken: individual.data.preview_token,
          previewExpires: individual.data.preview_expires });
      return reply(result, result.status === 'blocked' ? 409 : result.status === 'uncertain' ? 503 : 200);
    } catch {
      return reply({ error: 'manual_individual_reconciliation_required' }, 503);
    }
  }
  if (rawBody?.action === 'manual_preview' || rawBody?.action === 'manual_confirm') {
    const manual = ManualBody.safeParse(rawBody);
    if (!manual.success) return reply({ error: 'invalid_manual_request' }, 400);
    try {
      const result = await runManualKit(db, manual.data.action === 'manual_preview' ? 'preview' : 'confirm', manual.data,
        { adminId: authorization.userId, secret: service, previewToken: manual.data.preview_token,
          previewExpires: manual.data.preview_expires });
      return reply(result, result.status === 'blocked' ? 409 : result.status === 'uncertain' ? 503 : 200);
    } catch {
      // Provider bodies and addresses must never appear in logs or error responses.
      return reply({ error: 'manual_kit_reconciliation_required' }, 503);
    }
  }
  const parsed = Body.safeParse(rawBody);
  if (!parsed.success || (parsed.data.action === 'dry_run' && !parsed.data.order_id)) return reply({ error: 'invalid_request' }, 400);
  const { data: gate, error } = await db.from('hair_system_kit_activation').select('enabled,activation_cutoff').eq('singleton', true).maybeSingle();
  if (error) return reply({ active: false, reason: 'activation_state_unavailable' }, 503);
  if (parsed.data.action === 'ghl_recovery_preview' || parsed.data.action === 'ghl_recovery_confirm') {
    const orderId = parsed.data.order_id ?? '';
    if (!ghlRecoveryAllowed(orderId)) return reply({ error: 'order_not_authorized_for_ghl_recovery', authorized_order_ids: GHL_RECOVERY_ORDER_IDS }, 409);
    if (!gate) return reply({ error: 'activation_state_unavailable' }, 503);
    if (parsed.data.action === 'ghl_recovery_confirm' && parsed.data.confirm !== 'RECOVER_GHL_KIT') {
      return reply({ error: 'exact_confirmation_required', writes: 0, outbound_messages: 0 }, 400);
    }
    let evidence;
    try { evidence = await readGhlEvidence(orderId); }
    catch { return reply({ status: 'blocked', reason: 'fresh_ghl_reads_unavailable', writes: 0, outbound_messages: 0 }, 503); }
    const reason = qualifyGhlKit(evidence, orderId, gate.activation_cutoff);
    const [{ data: delivery, error: deliveryError }, { data: existingOrder, error: orderError }] = await Promise.all([
      db.from('hair_system_kit_deliveries').select('status').eq('location_id', evidence.order.locationId).eq('ghl_order_id', orderId).maybeSingle(),
      db.from('orders').select('id,status').eq('external_order_id', orderId).maybeSingle(),
    ]);
    if (deliveryError || orderError) return reply({ error: 'recovery_state_unavailable', writes: 0, outbound_messages: 0 }, 503);
    const summary = { order_id: orderId, payment_provider: 'ghl_payment_link', qualified: !reason, reason,
      payment_link_id: evidence.ghl.sourceId, product_id: evidence.ghl.productId,
      amount_minor: evidence.payment.receivedMinor, currency: evidence.payment.currency,
      shipping_address_source: 'GHL order contactSnapshot captured at purchase',
      shipping_complete: Boolean(evidence.shipping.name && evidence.shipping.address1 && evidence.shipping.city && evidence.shipping.state && evidence.shipping.postal_code && evidence.shipping.country),
      contact_complete: Boolean(evidence.contact.email && evidence.contact.phone),
      existing_order: Boolean(existingOrder), delivery_status: delivery?.status ?? null };
    if (parsed.data.action === 'ghl_recovery_preview') {
      return reply({ status: reason ? 'blocked' : delivery ? 'reserved_no_retry' : gate.enabled ? 'ready' : 'inactive', ...summary, writes: 0, outbound_messages: 0 }, reason ? 409 : 200);
    }
    if (reason) return reply({ status: 'blocked', ...summary, writes: 0, outbound_messages: 0 }, 409);
    try {
      const result = await processGhlOrder(db, orderId, { enabled: gate.enabled, cutoff: gate.activation_cutoff });
      const temporaryFailure = result.status === 'blocked' && 'reason' in result && ['fresh_ghl_reads_unavailable', 'supplier_page_visibility_unverified', 'supplier_delivery_not_attempted'].includes(result.reason ?? '');
      return reply({ ...result, ...summary, reason: 'reason' in result ? result.reason : reason }, temporaryFailure ? 503 : 200);
    } catch {
      return reply({ status: 'error', reason: 'ghl_recovery_reconciliation_required' }, 503);
    }
  }
  const relay = await relayProbe();
  if (parsed.data.action === 'dry_run' && parsed.data.order_id) {
    const key = hairSystemStripeKey();
    if (!key) return reply({ active: false, stripe_search: 'key_unavailable', writes: 0, outbound_messages: 0 }, 503);
    try {
      const e = await readStripeEvidence(parsed.data.order_id, '', key);
      return reply({ active: false, stripe_search: 'unique_payment_found', order_matches: e.order.id === parsed.data.order_id,
        recognized_offer_description: Object.values(KIT_ENROLLMENT_OFFERS).some(o => o.description === e.order.description),
        payment_succeeded: e.payment.status === 'succeeded' && e.payment.chargeStatus === 'succeeded',
        received_minor: e.payment.receivedMinor, refunded_minor: e.payment.refundedMinor,
        disputed: e.payment.disputed, shipping_complete: Boolean(e.shipping.name && e.shipping.address1 && e.shipping.city && e.shipping.state && e.shipping.postal_code && e.shipping.country),
        phone_in_stripe: false, writes: 0, outbound_messages: 0 });
    } catch (readError) {
      const reason = readError instanceof Error ? readError.message : 'stripe_read_failed';
      return reply({ active: false, stripe_search: reason, writes: 0, outbound_messages: 0 }, 503);
    }
  }
  return reply({ active: false, configured_enabled: gate?.enabled === true,
    activation_cutoff: gate?.activation_cutoff ?? null,
    relay, fresh_payment_reads: 'ghl_read_kit_order_bound', receiver: '/hair-system-kit/webhook',
    ghl_recovery_order_ids: GHL_RECOVERY_ORDER_IDS,
    writes: 0, outbound_messages: 0, order_id: parsed.data.order_id ?? null });
});
