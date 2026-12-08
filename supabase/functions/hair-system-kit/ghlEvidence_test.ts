import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { KIT_1997_PRODUCT, KIT_2997_PRODUCT, KIT_LOCATION, KIT_PAYMENT_LINK, kitOrderRow, processKit, qualifyGhlKit, qualifyGhlWebhookKit } from './logic.ts';
import { evidenceFromGhl, GHL_RECOVERY_ORDER_IDS, ghlRecoveryAllowed, readGhlEvidence } from '../_shared/hairSystemKit/ghlEvidence.ts';
import { handleGhlWebhook } from './ghlWebhook.ts';

const ORDER = '6b121c05a4746f35762e95c3';
const TRANSACTION = '6b121c063198533c67a5a526';
const CONTACT = '6IoYuQ6DnQU0dnVX22p7';
function fixture() {
  const createdAt = new Date(Date.now() - 20_000).toISOString();
  const paidAt = new Date(Date.now() - 10_000).toISOString();
  return { ok: true,
    order: { _id: ORDER, altId: KIT_LOCATION, altType: 'location', status: 'completed', paymentStatus: 'paid', liveMode: true,
      amount: 2997, currency: 'USD', createdAt, contactId: CONTACT,
      source: { type: 'payment_link', subType: 'payments_dashboard', id: KIT_PAYMENT_LINK },
      contactSnapshot: { id: CONTACT, locationId: KIT_LOCATION, firstName: 'Fixture', lastName: 'Buyer',
        email: 'fixture@example.com', phone: '+17275550100', address1: '140.1st Ave N', city: 'St. Petersburg',
        state: 'Florida', postalCode: '33701', country: 'US' },
      items: [{ product: { _id: KIT_2997_PRODUCT }, price: { _id: '69c04272e1fa5fd8dab8a7ef', amount: 2997, currency: 'USD', type: 'one_time' }, qty: 1 }] },
    transactions: { totalCount: 1, data: [{ _id: TRANSACTION, altId: KIT_LOCATION, altType: 'location', status: 'succeeded',
      liveMode: true, amount: 2997, amountRefunded: 0, currency: 'usd', entityId: ORDER, entityType: 'order',
      entitySourceId: KIT_PAYMENT_LINK, contactId: CONTACT, createdAt: paidAt,
      chargeSnapshot: { shipping: null, status: 'succeeded' } }] } };
}
const evidence = () => evidenceFromGhl(fixture(), ORDER);
const cutoff = () => new Date(Date.now() - 60_000).toISOString();

Deno.test('fresh paid GHL order and transaction qualify without Stripe shipping or payment proof', () => {
  const e = evidence();
  assertEquals(qualifyGhlKit(e, ORDER, cutoff()), null);
  assertEquals(e.shipping.address1, '140.1st Ave N');
  const row = kitOrderRow(e);
  assertEquals(row.payment_reference, `ghl:${TRANSACTION}`);
  const details = row.order_details as Record<string, unknown>;
  assertEquals(details.payment_provider, 'ghl_payment_link');
  assertEquals(details.shipping_address_source, 'GHL order contactSnapshot captured at purchase');
  assertEquals(details.ghl_payment_link_id, KIT_PAYMENT_LINK);
  assertEquals(details.ghl_product_id, KIT_2997_PRODUCT);
  assertEquals('stripe_charge_id' in row.order_details, false);
});

Deno.test('tokenless webhook processes fresh paid evidence once before exposing success', async () => {
  let reads = 0, rows = 0, reservations = 0, sends = 0;
  const response = await handleGhlWebhook({ order_id: ORDER, amount: 1, paymentStatus: 'pending' }, {
    activation: async () => ({ enabled: true, cutoff: cutoff() }),
    reserved: async () => false,
    process: async (orderId, gate) => {
      let fresh: ReturnType<typeof evidence> | undefined;
      try {
        fresh = await readGhlEvidence(orderId, async () => { reads++; return { ok: true as const, data: fixture() }; });
      } catch { return { status: 'blocked', reason: 'fresh_ghl_reads_unavailable' }; }
      const reason = qualifyGhlWebhookKit(fresh, orderId, gate.cutoff);
      if (reason) return { status: 'blocked', reason };
      return processKit(orderId, gate, {
        readFresh: async () => fresh!,
        ensureRow: async () => { rows++; return 'row'; }, confirmVisible: async () => true,
        reserve: async () => { reservations++; return true; }, releaseBeforeSend: async () => {},
        send: async () => { sends++; return { ok: true, messageId: 'fixture-message' }; }, finish: async () => {},
      });
    },
  });
  assertEquals(response, { httpStatus: 200, body: { status: 'sent' } });
  assertEquals({ reads, rows, reservations, sends }, { reads: 1, rows: 1, reservations: 1, sends: 1 });
});

Deno.test('pending, incomplete, non-live and ambiguous transactions fail closed', () => {
  for (const [mutate, reason] of [
    [(r: any) => { r.order.paymentStatus = 'pending'; }, 'payment_not_completed'],
    [(r: any) => { r.order.status = 'pending'; }, 'payment_not_completed'],
    [(r: any) => { r.transactions.data[0].status = 'processing'; }, 'payment_not_completed'],
    [(r: any) => { r.order.liveMode = false; }, 'payment_not_completed'],
    [(r: any) => { r.transactions.data[0].liveMode = false; }, 'payment_not_completed'],
    [(r: any) => { r.transactions.totalCount = 2; }, 'payment_linkage_missing'],
  ] as const) {
    const raw = fixture(); mutate(raw);
    assertEquals(qualifyGhlKit(evidenceFromGhl(raw, ORDER), ORDER, cutoff()), reason);
  }
});

Deno.test('missing purchase address or contact blocks before any supplier row', () => {
  for (const key of ['address1','city','state','postalCode','country'] as const) {
    const raw = fixture(); raw.order.contactSnapshot[key] = '';
    assertEquals(qualifyGhlKit(evidenceFromGhl(raw, ORDER), ORDER, cutoff()), 'shipping_missing');
  }
  const noEmail = fixture(); noEmail.order.contactSnapshot.email = '';
  assertEquals(qualifyGhlKit(evidenceFromGhl(noEmail, ORDER), ORDER, cutoff()), 'contact_missing');
  const noPhone = fixture(); noPhone.order.contactSnapshot.phone = '';
  assertEquals(qualifyGhlKit(evidenceFromGhl(noPhone, ORDER), ORDER, cutoff()), 'contact_missing');
});

Deno.test('wrong source, product, amount, currency, location or linkage cannot qualify', () => {
  for (const [mutate, reason] of [
    [(r: any) => { r.order.source.id = 'wrong'; }, 'wrong_order_or_offer'],
    [(r: any) => { r.order.source.type = 'invoice'; }, 'wrong_order_or_offer'],
    [(r: any) => { r.order.items[0].product._id = 'wrong'; }, 'wrong_order_or_offer'],
    [(r: any) => { r.order.amount = 100; r.transactions.data[0].amount = 100; }, 'received_amount_not_verified'],
    [(r: any) => { r.order.currency = 'EUR'; }, 'wrong_currency'],
    [(r: any) => { r.order.altId = 'wrong'; }, 'payment_linkage_missing'],
    [(r: any) => { r.transactions.data[0].entityId = 'wrong'; }, 'historical_or_ambiguous_purchase'],
    [(r: any) => { r.transactions.data[0].entitySourceId = 'wrong'; }, 'payment_linkage_missing'],
  ] as const) {
    const raw = fixture(); mutate(raw);
    assertEquals(qualifyGhlKit(evidenceFromGhl(raw, ORDER), ORDER, cutoff()), reason);
  }
});

Deno.test('refunds and historical purchases cannot release a kit', () => {
  const refunded = fixture(); refunded.transactions.data[0].amountRefunded = 1;
  assertEquals(qualifyGhlKit(evidenceFromGhl(refunded, ORDER), ORDER, cutoff()), 'refunded_or_unknown');
  const old = fixture(); old.order.createdAt = '2026-01-01T00:00:00Z'; old.transactions.data[0].createdAt = '2026-01-01T00:00:01Z';
  assertEquals(qualifyGhlKit(evidenceFromGhl(old, ORDER), ORDER, cutoff()), 'historical_or_ambiguous_purchase');
});

Deno.test('the $1997 product requires its own exact full amount', () => {
  const raw: any = fixture();
  raw.order.amount = 1997; raw.order.items[0].product._id = KIT_1997_PRODUCT;
  raw.order.items[0].price.amount = 1997; raw.transactions.data[0].amount = 1997;
  assertEquals(qualifyGhlKit(evidenceFromGhl(raw, ORDER), ORDER, cutoff()), null);
  raw.transactions.data[0].amount = 500;
  assertEquals(qualifyGhlKit(evidenceFromGhl(raw, ORDER), ORDER, cutoff()), 'received_amount_not_verified');
});

Deno.test('automatic webhook accepts only the exact $2997 kit while admin qualification stays unchanged', () => {
  const raw: any = fixture();
  raw.order.amount = 1997; raw.order.items[0].product._id = KIT_1997_PRODUCT;
  raw.order.items[0].price.amount = 1997; raw.transactions.data[0].amount = 1997;
  const e = evidenceFromGhl(raw, ORDER);
  assertEquals(qualifyGhlKit(e, ORDER, cutoff()), null);
  assertEquals(qualifyGhlWebhookKit(e, ORDER, cutoff()), 'wrong_order_or_offer');
  assertEquals(qualifyGhlWebhookKit(evidence(), ORDER, cutoff()), null);
});

Deno.test('rejected GHL payment evidence causes no row, reservation or supplier send', async () => {
  let sideEffects = 0;
  const raw = fixture(); raw.order.paymentStatus = 'pending';
  const result = await processKit(ORDER, { enabled: true, cutoff: cutoff() }, {
    readFresh: async () => evidenceFromGhl(raw, ORDER),
    ensureRow: async () => { sideEffects++; return 'row'; }, confirmVisible: async () => { sideEffects++; return true; },
    reserve: async () => { sideEffects++; return true; }, releaseBeforeSend: async () => { sideEffects++; },
    send: async () => { sideEffects++; return { ok: true, messageId: 'must-not-send' }; }, finish: async () => { sideEffects++; },
  });
  assertEquals(result, { status: 'blocked', reason: 'payment_not_completed' });
  assertEquals(sideEffects, 0);
});

Deno.test('permanent order reservation prevents duplicate supplier email for GHL retries', async () => {
  let sends = 0, rows = 0, reserved = false;
  const d = { readFresh: async () => evidence(), ensureRow: async (row: ReturnType<typeof kitOrderRow>) => { rows++; assertEquals(row.payment_reference, `ghl:${TRANSACTION}`); return 'row'; },
    confirmVisible: async () => true, reserve: async () => { if (reserved) return false; reserved = true; return true; },
    releaseBeforeSend: async () => { reserved = false; }, send: async () => { sends++; return { ok: true, messageId: 'msg' }; }, finish: async () => {} };
  assertEquals((await processKit(ORDER, { enabled: true, cutoff: cutoff() }, d)).status, 'sent');
  assertEquals((await processKit(ORDER, { enabled: true, cutoff: cutoff() }, d)).status, 'reserved_no_retry');
  assertEquals({ sends, rows }, { sends: 1, rows: 2 });
});

Deno.test('relay reader uses only read_kit_order and exact order ID', async () => {
  let call: unknown;
  const e = await readGhlEvidence(ORDER, async (action, payload) => {
    call = { action, payload };
    return { ok: true as const, data: fixture() };
  });
  assertEquals(call, { action: 'read_kit_order', payload: { orderId: ORDER } });
  assertEquals(e.payment.id, TRANSACTION);
});

Deno.test('admin recovery is restricted to the three explicitly authorized orders', () => {
  assertEquals(GHL_RECOVERY_ORDER_IDS.length, 3);
  for (const id of GHL_RECOVERY_ORDER_IDS) assertEquals(ghlRecoveryAllowed(id), true);
  assertEquals(ghlRecoveryAllowed('6b121c05a4746f35762e95c4'), false);
  assertEquals(ghlRecoveryAllowed(''), false);
});
