import { z } from 'npm:zod@3';

const WebhookBody = z.object({ order_id: z.string().regex(/^[a-f0-9]{24}$/i) }).passthrough();

export type GhlWebhookGate = { enabled: boolean; cutoff: string };
export type GhlWebhookProcessResult = { status: string; reason?: string };
type Deps = {
  activation: () => Promise<GhlWebhookGate | null>;
  reserved: (orderId: string) => Promise<boolean>;
  process: (orderId: string, gate: GhlWebhookGate) => Promise<GhlWebhookProcessResult>;
};

function publicResult(result: GhlWebhookProcessResult) {
  const temporaryFailure = result.status === 'error' ||
    (result.status === 'blocked' && ['fresh_ghl_reads_unavailable', 'supplier_page_visibility_unverified', 'supplier_delivery_not_attempted'].includes(result.reason ?? ''));
  return { httpStatus: temporaryFailure ? 503 : 200, body: { status: result.status } };
}

/** The workflow payload is only an order-ID hint. All customer/payment fields
 * are ignored; fresh server-side GHL evidence and permanent reservations decide
 * eligibility. Public responses contain only a generic status. */
export async function handleGhlWebhook(raw: unknown, d: Deps) {
  const body = WebhookBody.safeParse(raw);
  if (!body.success) return { httpStatus: 400, body: { status: 'invalid_request' } };
  let gate: GhlWebhookGate | null;
  try { gate = await d.activation(); } catch { return { httpStatus: 503, body: { status: 'error' } }; }
  if (!gate) return { httpStatus: 503, body: { status: 'error' } };
  if (gate.enabled !== true) return { httpStatus: 200, body: { status: 'inactive' } };
  try {
    if (await d.reserved(body.data.order_id)) return { httpStatus: 200, body: { status: 'reserved_no_retry' } };
  } catch { return { httpStatus: 503, body: { status: 'error' } }; }
  try {
    return publicResult(await d.process(body.data.order_id, gate));
  } catch {
    return { httpStatus: 503, body: { status: 'error' } };
  }
}
