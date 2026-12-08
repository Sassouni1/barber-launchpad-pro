import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { handleGhlWebhook, type GhlWebhookProcessResult } from './ghlWebhook.ts';

const ORDER = '6b121c05a4746f35762e95c3';
const gate = { enabled: true, cutoff: '2026-10-27T00:00:00Z' };
function deps(result: GhlWebhookProcessResult, onProcess?: () => void) {
  return {
    activation: async () => gate,
    reserved: async () => false,
    process: async (orderId: string, receivedGate: typeof gate) => {
      assertEquals(orderId, ORDER);
      assertEquals(receivedGate, gate);
      onProcess?.();
      return result;
    },
  };
}

Deno.test('no-token valid paid GHL order returns only a generic success status', async () => {
  let processed = 0;
  const response = await handleGhlWebhook({
    order_id: ORDER,
    customer: { email: 'caller-controlled@example.com' },
    paymentStatus: 'paid',
    amount: 1,
  }, deps({ status: 'sent' }, () => { processed++; }));
  assertEquals(response, { httpStatus: 200, body: { status: 'sent' } });
  assertEquals(processed, 1);
});

Deno.test('invalid random IDs fail closed without exposing internal reasons', async () => {
  let processed = 0;
  const malformed = await handleGhlWebhook({ order_id: 'random' }, deps({ status: 'sent' }, () => { processed++; }));
  assertEquals(malformed, { httpStatus: 400, body: { status: 'invalid_request' } });
  const missing = await handleGhlWebhook({ order_id: ORDER }, deps({ status: 'blocked', reason: 'fresh_ghl_reads_unavailable' }, () => { processed++; }));
  assertEquals(missing, { httpStatus: 503, body: { status: 'blocked' } });
  assertEquals(processed, 1);
});

Deno.test('unpaid GHL evidence is blocked with no public payment detail', async () => {
  const response = await handleGhlWebhook({ order_id: ORDER }, deps({ status: 'blocked', reason: 'payment_not_completed' }));
  assertEquals(response, { httpStatus: 200, body: { status: 'blocked' } });
});

Deno.test('wrong GHL source is blocked with no public source detail', async () => {
  const response = await handleGhlWebhook({ order_id: ORDER }, deps({ status: 'blocked', reason: 'wrong_order_or_offer' }));
  assertEquals(response, { httpStatus: 200, body: { status: 'blocked' } });
});

Deno.test('known order replay returns reserved_no_retry before processing or sending', async () => {
  let processed = 0;
  const response = await handleGhlWebhook({ order_id: ORDER }, {
    activation: async () => gate,
    reserved: async orderId => { assertEquals(orderId, ORDER); return true; },
    process: async () => { processed++; return { status: 'sent' }; },
  });
  assertEquals(response, { httpStatus: 200, body: { status: 'reserved_no_retry' } });
  assertEquals(processed, 0);
});
