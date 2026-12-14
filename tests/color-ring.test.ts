import { describe, expect, it } from "bun:test";
import {
  COLOR_RING_AMOUNT_CENTS, COLOR_RING_PRODUCT_NAME, colorRingCheckoutParams, parseColorRingBuyer, verifyPaidColorRingSession,
} from "../supabase/functions/_shared/colorRing.ts";
import { recordPaidColorRing } from "../supabase/functions/_shared/colorRingRuntime.ts";

const ORDER = "11111111-2222-3333-4444-555555555555";
const buyer = { name: "Test Buyer", email: "Buyer@Example.com", phone: "(555) 010-2000", address1: "1 Main St", address2: "", city: "Tampa", state: "fl", zip: "33601" };
const row = { id: ORDER, user_id: "user-1", status: "awaiting_payment", stripe_checkout_session_id: "cs_live_abc" };
const paidSession = () => ({
  id: "cs_live_abc", mode: "payment", livemode: true, status: "complete", payment_status: "paid", currency: "usd", amount_total: 5000, customer: "cus_1",
  metadata: { purchase: "color_ring", color_ring_order_id: ORDER, user_id: "user-1" },
  payment_intent: { id: "pi_1", status: "succeeded", amount_received: 5000, latest_charge: "ch_1" },
});

describe("Color Ring price", () => {
  it("is named Color Ring and costs exactly $50 USD once", () => {
    expect(COLOR_RING_PRODUCT_NAME).toBe("Color Ring");
    expect(COLOR_RING_AMOUNT_CENTS).toBe(5000);
    const form = colorRingCheckoutParams({ orderId: ORDER, userId: "user-1", returnUrl: "https://x/y", email: "a@b.co" });
    expect(form.get("mode")).toBe("payment");
    expect(form.get("line_items[0][price_data][unit_amount]")).toBe("5000");
    expect(form.get("line_items[0][price_data][currency]")).toBe("usd");
    expect(form.get("line_items[0][price_data][product_data][name]")).toBe("Color Ring");
    expect(form.get("line_items[0][quantity]")).toBe("1");
    expect(form.get("adaptive_pricing[enabled]")).toBe("false");
  });
  it("adds no shipping fee or second line item", () => {
    const form = colorRingCheckoutParams({ orderId: ORDER, userId: "user-1", returnUrl: "https://x/y", email: "a@b.co" });
    expect([...form.keys()].some((k) => k.startsWith("line_items[1]") || k.startsWith("shipping_options"))).toBe(false);
  });
  it("ignores a client-supplied amount", () => {
    const parsed = parseColorRingBuyer({ ...buyer, amount: 1, amountCents: 1, price: 0 });
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(Object.keys(parsed.buyer).some((k) => /amount|price/.test(k))).toBe(false);
  });
});

describe("Color Ring buyer and shipping details", () => {
  it("accepts complete details and normalises state and email", () => {
    const parsed = parseColorRingBuyer(buyer);
    expect(parsed.ok && parsed.buyer.ship_state).toBe("FL");
    expect(parsed.ok && parsed.buyer.buyer_email).toBe("buyer@example.com");
  });
  for (const missing of ["name", "email", "phone", "address1", "city", "state", "zip"]) {
    it(`requires ${missing}`, () => {
      expect(parseColorRingBuyer({ ...buyer, [missing]: "" }).ok).toBe(false);
    });
  }
});

describe("Color Ring paid-order recording", () => {
  it("accepts a fully paid matching session with Stripe IDs", () => {
    const verdict = verifyPaidColorRingSession(paidSession(), row, true);
    expect(verdict).toEqual({ ok: true, evidence: { stripe_payment_intent_id: "pi_1", stripe_charge_id: "ch_1", stripe_customer_id: "cus_1", amount_paid_cents: 5000, livemode: true } });
  });
  const rejects: [string, (s: any) => void, string][] = [
    ["unpaid", (s) => { s.payment_status = "unpaid"; s.status = "open"; }, "not_paid"],
    ["expired/cancelled", (s) => { s.status = "expired"; s.payment_status = "unpaid"; }, "not_paid"],
    ["wrong amount", (s) => { s.amount_total = 100; }, "wrong_amount"],
    ["wrong currency", (s) => { s.currency = "eur"; }, "wrong_currency"],
    ["another order's session", (s) => { s.id = "cs_live_other"; }, "session_mismatch"],
    ["another member", (s) => { s.metadata.user_id = "user-2"; }, "owner_mismatch"],
    ["test-mode session on live", (s) => { s.livemode = false; }, "wrong_livemode"],
    ["failed payment", (s) => { s.payment_intent.status = "requires_payment_method"; }, "payment_not_succeeded"],
    ["a different product", (s) => { s.metadata.purchase = "hair_system"; }, "not_color_ring"],
  ];
  for (const [label, mutate, reason] of rejects) {
    it(`rejects ${label}`, () => {
      const session = paidSession(); mutate(session);
      expect(verifyPaidColorRingSession(session, row, true)).toEqual({ ok: false, reason });
    });
  }
  it("rejects a session with no saved order", () => {
    expect(verifyPaidColorRingSession(paidSession(), null, true)).toEqual({ ok: false, reason: "order_not_found" });
  });
});

describe("Color Ring webhook retries", () => {
  const fakeDb = (state: { row: any; updates: number }) => ({
    from: () => {
      const q: any = { _update: null as any };
      q.select = () => q; q.eq = () => q;
      q.update = (patch: any) => { q._update = patch; return q; };
      q.maybeSingle = async () => ({ data: state.row ? { ...state.row } : null, error: null });
      q.then = (resolve: any) => {
        if (q._update && state.row.status === "awaiting_payment") { Object.assign(state.row, q._update); state.updates++; return resolve({ data: [{ id: state.row.id }], error: null }); }
        return resolve({ data: [], error: null });
      };
      return q;
    },
  });
  const withStripe = async (session: any, run: () => Promise<any>) => {
    const original = globalThis.fetch;
    globalThis.fetch = (async () => new Response(JSON.stringify(session), { status: 200 })) as any;
    try { return await run(); } finally { globalThis.fetch = original; }
  };

  it("records one paid order and a repeated delivery changes nothing", async () => {
    const state = { row: { ...row }, updates: 0 };
    const first = await withStripe(paidSession(), () => recordPaidColorRing(fakeDb(state), "cs_live_abc", "sk_live_x"));
    const second = await withStripe(paidSession(), () => recordPaidColorRing(fakeDb(state), "cs_live_abc", "sk_live_x"));
    expect(first).toEqual({ status: "recorded", orderId: ORDER });
    expect(second).toEqual({ status: "already_recorded", orderId: ORDER });
    expect(state.updates).toBe(1);
    expect(state.row.status).toBe("paid");
    expect(state.row.stripe_payment_intent_id).toBe("pi_1");
    expect(state.row.amount_paid_cents).toBe(5000);
  });
  it("never marks an unpaid or cancelled checkout as paid", async () => {
    const state = { row: { ...row }, updates: 0 };
    const session = paidSession(); session.status = "expired"; session.payment_status = "unpaid";
    const result = await withStripe(session, () => recordPaidColorRing(fakeDb(state), "cs_live_abc", "sk_live_x"));
    expect(result).toEqual({ status: "not_paid" });
    expect(state.updates).toBe(0);
    expect(state.row.status).toBe("awaiting_payment");
  });
  it("refuses to confirm another member's payment on the return page", async () => {
    const state = { row: { ...row }, updates: 0 };
    const result = await withStripe(paidSession(), () => recordPaidColorRing(fakeDb(state), "cs_live_abc", "sk_live_x", "user-2"));
    expect(result).toEqual({ status: "rejected", reason: "owner_mismatch" });
    expect(state.updates).toBe(0);
  });
});
