// Color Ring purchase rules. Pure: shared by the checkout function, the signed
// Stripe webhook branch and the tests. The price lives only here, on the server.
export const COLOR_RING_PRODUCT_NAME = "Color Ring";
export const COLOR_RING_AMOUNT_CENTS = 5000;
export const COLOR_RING_CURRENCY = "usd";
export const COLOR_RING_PURCHASE_TAG = "color_ring";

export type ColorRingBuyer = {
  buyer_name: string; buyer_email: string; buyer_phone: string;
  ship_address_1: string; ship_address_2: string; ship_city: string;
  ship_state: string; ship_zip: string; ship_country: "US";
};

const clean = (value: unknown, limit: number) =>
  String(value ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, limit);

/** Validates buyer and shipping input. Any client-supplied price is ignored. */
export function parseColorRingBuyer(input: Record<string, unknown>): { ok: true; buyer: ColorRingBuyer } | { ok: false; error: string } {
  const buyer: ColorRingBuyer = {
    buyer_name: clean(input.name, 100),
    buyer_email: clean(input.email, 255).toLowerCase(),
    buyer_phone: clean(input.phone, 40),
    ship_address_1: clean(input.address1, 150),
    ship_address_2: clean(input.address2, 150),
    ship_city: clean(input.city, 100),
    ship_state: clean(input.state, 2).toUpperCase(),
    ship_zip: clean(input.zip, 10),
    ship_country: "US",
  };
  if (buyer.buyer_name.length < 2) return { ok: false, error: "Please enter your full name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyer.buyer_email)) return { ok: false, error: "Please enter a valid email address." };
  if (buyer.buyer_phone.replace(/\D/g, "").length < 10) return { ok: false, error: "Please enter a valid phone number." };
  if (!buyer.ship_address_1) return { ok: false, error: "Please enter your shipping street address." };
  if (!buyer.ship_city) return { ok: false, error: "Please enter your shipping city." };
  if (!/^[A-Z]{2}$/.test(buyer.ship_state)) return { ok: false, error: "Please enter your two-letter state." };
  if (!/^\d{5}(-\d{4})?$/.test(buyer.ship_zip)) return { ok: false, error: "Please enter a valid ZIP code." };
  return { ok: true, buyer };
}

/** Stripe Checkout parameters. Amount, currency and name are fixed server-side. */
export function colorRingCheckoutParams(opts: { orderId: string; userId: string; returnUrl: string; customerId?: string | null; email: string }) {
  const form = new URLSearchParams({
    mode: "payment",
    ui_mode: "embedded",
    return_url: opts.returnUrl,
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": COLOR_RING_CURRENCY,
    "line_items[0][price_data][unit_amount]": String(COLOR_RING_AMOUNT_CENTS),
    "line_items[0][price_data][product_data][name]": COLOR_RING_PRODUCT_NAME,
    // Always charged in USD, wherever the buyer is.
    "adaptive_pricing[enabled]": "false",
    "metadata[purchase]": COLOR_RING_PURCHASE_TAG,
    "metadata[color_ring_order_id]": opts.orderId,
    "metadata[user_id]": opts.userId,
    "payment_intent_data[description]": COLOR_RING_PRODUCT_NAME,
    "payment_intent_data[metadata][purchase]": COLOR_RING_PURCHASE_TAG,
    "payment_intent_data[metadata][color_ring_order_id]": opts.orderId,
    "payment_intent_data[metadata][user_id]": opts.userId,
  });
  if (opts.customerId) form.set("customer", opts.customerId);
  else form.set("customer_email", opts.email);
  return form;
}

export type ColorRingRow = { id: string; user_id: string; status: string; stripe_checkout_session_id: string | null };

export type PaidEvidence = {
  stripe_payment_intent_id: string; stripe_charge_id: string | null; stripe_customer_id: string | null;
  amount_paid_cents: number; livemode: boolean;
};

/**
 * Decides whether a freshly read Stripe Checkout session proves that this
 * exact Color Ring order was paid in full. Anything uncertain is rejected.
 */
export function verifyPaidColorRingSession(session: Record<string, any>, row: ColorRingRow | null, expectedLivemode: boolean):
  { ok: true; evidence: PaidEvidence } | { ok: false; reason: string } {
  if (!row) return { ok: false, reason: "order_not_found" };
  if (session?.metadata?.purchase !== COLOR_RING_PURCHASE_TAG) return { ok: false, reason: "not_color_ring" };
  if (session.metadata?.color_ring_order_id !== row.id) return { ok: false, reason: "order_mismatch" };
  if (session.metadata?.user_id !== row.user_id) return { ok: false, reason: "owner_mismatch" };
  if (!row.stripe_checkout_session_id || session.id !== row.stripe_checkout_session_id) return { ok: false, reason: "session_mismatch" };
  if (session.mode !== "payment") return { ok: false, reason: "wrong_mode" };
  if (session.livemode !== expectedLivemode) return { ok: false, reason: "wrong_livemode" };
  if (session.status !== "complete" || session.payment_status !== "paid") return { ok: false, reason: "not_paid" };
  if (String(session.currency).toLowerCase() !== COLOR_RING_CURRENCY) return { ok: false, reason: "wrong_currency" };
  if (session.amount_total !== COLOR_RING_AMOUNT_CENTS) return { ok: false, reason: "wrong_amount" };
  const intent = session.payment_intent;
  if (!intent || typeof intent !== "object" || !/^pi_/.test(intent.id ?? "")) return { ok: false, reason: "missing_payment" };
  if (intent.status !== "succeeded" || intent.amount_received !== COLOR_RING_AMOUNT_CENTS) return { ok: false, reason: "payment_not_succeeded" };
  const charge = typeof intent.latest_charge === "string" ? intent.latest_charge : intent.latest_charge?.id ?? null;
  const customer = typeof session.customer === "string" ? session.customer : session.customer?.id ?? null;
  return { ok: true, evidence: { stripe_payment_intent_id: intent.id, stripe_charge_id: charge, stripe_customer_id: customer, amount_paid_cents: session.amount_total, livemode: session.livemode === true } };
}
