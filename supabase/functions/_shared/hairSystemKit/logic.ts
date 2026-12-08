// Kit pipeline shared by the GHL payment-link receiver and legacy non-GHL
// Stripe evidence. Every path requires fresh provider evidence and an atomic
// supplier-delivery reservation before any order row or email is released.
export const KIT_LOCATION = 'JVBUuL3dVwZahuGay9T1';
export const KIT_PAYMENT_LINK = '69c05205b5622a509ebe35cd';
export const KIT_STRIPE_ACCOUNT = 'acct_1LMNKMI6LFtj88Bq';
export const KIT_STRIPE_APPLICATION = 'ca_D5Mpe2emSMW6EZeofhNaydC4Kq5zGxQo';
export const KIT_ENROLLMENT_DESCRIPTION = 'Barber Launch Hair System Mastery & Marketing ($2997)';
export const KIT_2997_PRODUCT = '69c04272e1fa5f9772b8a7ea';
export const KIT_1997_PRODUCT = '69124b3bff3e41840f4d4b2d';
export const KIT_ENROLLMENT_OFFERS = {
  [KIT_2997_PRODUCT]: { description: KIT_ENROLLMENT_DESCRIPTION, minimumReceivedMinor: 299700 },
  [KIT_1997_PRODUCT]: { description: 'Barber Launch Hair System Mastery & Marketing ($1997)', minimumReceivedMinor: 199700 },
} as const;
export const KIT_ITEMS = ['One #2 skin hair system', 'One #2 lace hair system', 'Color wheel', 'Adhesive', 'Tape', 'C22 spray'];

/** Stripe's exact paid-purchase description selects the legacy non-GHL offer. */
export function kitEnrollmentOffer(description: string): { description: string; minimumReceivedMinor: number } | null {
  return Object.values(KIT_ENROLLMENT_OFFERS).find(offer => offer.description === description) ?? null;
}

export type KitEvidence = {
  readAt: string;
  order: { id: string; locationId: string; description: string; createdAt: string; paidAt: string };
  payment: { id: string; orderId: string; locationId: string; contactId: string; application: string;
    live: boolean; status: string; currency: string; receivedMinor: number; chargeId: string;
    chargeStatus: string; chargePaid: boolean; chargeCaptured: boolean; chargeAmountMinor: number;
    refundedMinor: number; disputed: boolean };
  shipping: { name: string; address1: string; address2?: string; city: string; state: string; postal_code: string; country: string };
  contact: { email: string; phone: string };
};

/** Fresh GHL order + transaction evidence. No Stripe field is read or used. */
export type GhlKitEvidence = {
  provider: 'ghl_payment_link';
  readAt: string;
  order: { id: string; locationId: string; description: string; createdAt: string; paidAt: string };
  payment: { id: string; orderId: string; locationId: string; contactId: string;
    live: boolean; status: string; currency: string; receivedMinor: number; refundedMinor: number };
  shipping: { name: string; address1: string; address2?: string; city: string; state: string; postal_code: string; country: string };
  contact: { email: string; phone: string };
  ghl: {
    orderAltType: string; transactionAltType: string; orderStatus: string; paymentStatus: string;
    sourceType: string; sourceSubType: string; sourceId: string; productId: string;
    quantity: number; itemAmountMinor: number; itemCurrency: string; priceType: string;
    orderAmountMinor: number; orderCurrency: string; contactLocationId: string; snapshotContactId: string; orderContactId: string;
    transactionEntityType: string; transactionEntitySourceId: string;
    transactionsTotal: number; transactionsReturned: number; matchingTransactions: number;
  };
};
export type AnyKitEvidence = KitEvidence | GhlKitEvidence;
export function isGhlKitEvidence(e: AnyKitEvidence): e is GhlKitEvidence {
  return (e as GhlKitEvidence).provider === 'ghl_payment_link';
}

function datesAndContactValid(e: AnyKitEvidence, cutoff: string, now: number): string | null {
  const c = Date.parse(cutoff), read = Date.parse(e.readAt);
  if (!Number.isFinite(c) || c > now || !Number.isFinite(read) || read > now || now - read > 30_000) return 'fresh_evidence_or_cutoff_missing';
  const created = Date.parse(e.order.createdAt), paid = Date.parse(e.order.paidAt);
  if (!Number.isFinite(created) || !Number.isFinite(paid) || created <= c || paid < created || paid > now) return 'historical_or_ambiguous_purchase';
  if (['name','address1','city','state','postal_code','country'].some(k => !String(e.shipping[k as keyof typeof e.shipping] ?? '').trim())) return 'shipping_missing';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.contact.email) || !e.contact.phone.trim()) return 'contact_missing';
  return null;
}

export function qualifyKit(e: KitEvidence, orderId: string, cutoff: string, now = Date.now()): string | null {
  const offer = kitEnrollmentOffer(e.order.description);
  if (!offer) return 'wrong_order_or_offer';
  const common = datesAndContactValid(e, cutoff, now);
  if (common) return common;
  const o = e.order, p = e.payment;
  if (o.id !== orderId || o.locationId !== KIT_LOCATION || p.orderId !== orderId || p.locationId !== KIT_LOCATION ||
    !p.contactId || p.application !== KIT_STRIPE_APPLICATION) return 'payment_linkage_missing';
  // GHL-origin Stripe payments in the legacy flow have no immutable product
  // ID. The exact Stripe description and full-payment threshold are required.
  if (!/^pi_[A-Za-z0-9]+$/.test(p.id) || !/^(ch|py)_[A-Za-z0-9]+$/.test(p.chargeId) ||
    p.live !== true || p.status !== 'succeeded' || p.chargeStatus !== 'succeeded' ||
    p.chargePaid !== true || p.chargeCaptured !== true || p.disputed !== false) return 'payment_not_completed';
  if (p.currency !== 'usd') return 'wrong_currency';
  if (!Number.isSafeInteger(p.receivedMinor) || p.receivedMinor < offer.minimumReceivedMinor ||
    !Number.isSafeInteger(p.chargeAmountMinor) || p.chargeAmountMinor !== p.receivedMinor) return 'received_amount_not_verified';
  if (p.refundedMinor !== 0) return 'refunded_or_unknown';
  return null;
}

export function qualifyGhlKit(e: GhlKitEvidence, orderId: string, cutoff: string, now = Date.now()): string | null {
  const offer = kitEnrollmentOffer(e.order.description);
  const g = e.ghl;
  if (!offer || KIT_ENROLLMENT_OFFERS[g.productId as keyof typeof KIT_ENROLLMENT_OFFERS]?.description !== offer.description) return 'wrong_order_or_offer';
  const common = datesAndContactValid(e, cutoff, now);
  if (common) return common;
  const o = e.order, p = e.payment;
  if (o.id !== orderId || o.locationId !== KIT_LOCATION || g.orderAltType !== 'location') return 'payment_linkage_missing';
  if (!/^[a-f0-9]{24}$/i.test(p.id) || p.orderId !== orderId || p.locationId !== KIT_LOCATION ||
    g.transactionAltType !== 'location' || !p.contactId || p.contactId !== g.snapshotContactId || p.contactId !== g.orderContactId ||
    g.contactLocationId !== KIT_LOCATION || g.transactionEntityType !== 'order' ||
    g.transactionEntitySourceId !== KIT_PAYMENT_LINK || g.transactionsTotal !== 1 ||
    g.transactionsReturned !== 1 || g.matchingTransactions !== 1) return 'payment_linkage_missing';
  if (g.sourceType !== 'payment_link' || g.sourceSubType !== 'payments_dashboard' ||
    g.sourceId !== KIT_PAYMENT_LINK || g.quantity !== 1 || g.priceType !== 'one_time') return 'wrong_order_or_offer';
  if (o.id !== p.orderId || g.orderStatus !== 'completed' || g.paymentStatus !== 'paid' ||
    p.live !== true || p.status !== 'succeeded') return 'payment_not_completed';
  if (p.currency !== 'usd' || g.orderCurrency !== 'usd' || g.itemCurrency !== 'usd') return 'wrong_currency';
  if (!Number.isSafeInteger(p.receivedMinor) || p.receivedMinor !== offer.minimumReceivedMinor ||
    g.orderAmountMinor !== offer.minimumReceivedMinor || g.itemAmountMinor !== offer.minimumReceivedMinor) return 'received_amount_not_verified';
  if (p.refundedMinor !== 0) return 'refunded_or_unknown';
  return null;
}

/** The automatic payment-link webhook is restricted to the $2,997 kit.
 * Admin recovery retains its separately authorized product handling. */
export function qualifyGhlWebhookKit(e: GhlKitEvidence, orderId: string, cutoff: string, now = Date.now()): string | null {
  if (e.ghl.productId !== KIT_2997_PRODUCT) return 'wrong_order_or_offer';
  return qualifyGhlKit(e, orderId, cutoff, now);
}

export function kitPaymentReference(e: AnyKitEvidence): string {
  return `${isGhlKitEvidence(e) ? 'ghl' : 'stripe'}:${e.payment.id}`;
}

export function kitOrderRow(e: AnyKitEvidence) {
  const ghl = isGhlKitEvidence(e);
  return {
    external_order_id: e.order.id, user_id: null, customer_name: e.shipping.name,
    customer_email: e.contact.email, status: 'pending', order_date: e.order.paidAt,
    payment_reference: kitPaymentReference(e),
    order_details: { supplier_kit: true, full_name: e.shipping.name, phone: e.contact.phone,
      shipping_address: e.shipping, ghl_location_id: KIT_LOCATION,
      ghl_order_id: e.order.id, provider_payment_id: e.payment.id,
      purchase_description: e.order.description, purchased_at: e.order.paidAt,
      ...(ghl ? {
        payment_provider: 'ghl_payment_link', ghl_transaction_id: e.payment.id,
        ghl_payment_link_id: e.ghl.sourceId, ghl_product_id: e.ghl.productId,
        shipping_address_source: 'GHL order contactSnapshot captured at purchase',
      } : { stripe_charge_id: e.payment.chargeId }),
      order: { line_items: KIT_ITEMS.map(title => ({ title, quantity: 1 })) } },
  };
}
function escapeHtml(value: string) { return value.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] ?? c)); }
export function kitEmail(orderId: string, evidence: AnyKitEvidence) {
  const url = `https://member.thebarberlaunch.com/newtimes?order=${encodeURIComponent(orderId)}`;
  const address = [evidence.shipping.address1, evidence.shipping.address2, evidence.shipping.city,
    evidence.shipping.state, evidence.shipping.postal_code, evidence.shipping.country].filter(Boolean).join(', ');
  return { role: 'supplier', to: 'sales30@newtimeshair.com', subject: 'New Hair System Kit Order',
    html: `<p>New order for ${escapeHtml(evidence.shipping.name)} at ${escapeHtml(address)}.</p><p><a href="${escapeHtml(url)}">Click here to view order and add tracking details.</a></p>` };
}
type Deps = {
  readFresh: (orderId: string) => Promise<AnyKitEvidence>;
  ensureRow: (row: ReturnType<typeof kitOrderRow>) => Promise<string>;
  confirmVisible: (id: string, e: AnyKitEvidence) => Promise<boolean>;
  reserve: (locationId: string, orderId: string, rowId: string) => Promise<boolean>;
  releaseBeforeSend: (orderId: string) => Promise<void>;
  send: (mail: ReturnType<typeof kitEmail>) => Promise<{ ok: boolean; messageId?: string | null; safeRetry?: boolean }>;
  finish: (orderId: string, status: 'sent' | 'uncertain', messageId: string | null) => Promise<void>;
  readFailureReason?: string;
};
export async function processKit(orderId: string, gate: { enabled: boolean; cutoff: string } | null, d: Deps) {
  if (gate?.enabled !== true) return { status: 'inactive' };
  let e: AnyKitEvidence;
  try { e = await d.readFresh(orderId); } catch { return { status: 'blocked', reason: d.readFailureReason ?? 'fresh_stripe_reads_unavailable' }; }
  const reason = isGhlKitEvidence(e) ? qualifyGhlKit(e, orderId, gate.cutoff) : qualifyKit(e, orderId, gate.cutoff);
  if (reason) return { status: 'blocked', reason };
  const rowId = await d.ensureRow(kitOrderRow(e));
  if (!await d.confirmVisible(rowId, e)) return { status: 'blocked', reason: 'supplier_page_visibility_unverified' };
  // Reserve before sending. Release only when the relay proves no send was attempted.
  if (!await d.reserve(KIT_LOCATION, orderId, rowId)) return { status: 'reserved_no_retry' };
  try {
    const r = await d.send(kitEmail(orderId, e));
    if (!r.ok && r.safeRetry) {
      await d.releaseBeforeSend(orderId);
      return { status: 'blocked', reason: 'supplier_delivery_not_attempted' };
    }
    const status = r.ok && r.messageId ? 'sent' : 'uncertain';
    await d.finish(orderId, status, r.messageId ?? null);
    return { status };
  } catch {
    await d.finish(orderId, 'uncertain', null).catch(() => {});
    return { status: 'uncertain' };
  }
}
