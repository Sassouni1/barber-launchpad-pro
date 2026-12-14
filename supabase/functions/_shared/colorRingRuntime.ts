// Records a Color Ring order as paid. Used by both the buyer's return visit and
// the signed Stripe webhook; the conditional update makes repeats harmless.
import { stripeGet } from "./hairSystemFulfillment.ts";
import { verifyPaidColorRingSession } from "./colorRing.ts";

export type RecordResult =
  | { status: "recorded" | "already_recorded"; orderId: string }
  | { status: "not_paid" }
  | { status: "rejected"; reason: string };

export async function recordPaidColorRing(db: any, sessionId: string, stripeSecret: string, expectedUserId?: string): Promise<RecordResult> {
  if (!/^cs_(live|test)_[A-Za-z0-9]+$/.test(sessionId)) return { status: "rejected", reason: "invalid_session" };
  // Always a fresh read from Stripe: caller-supplied event data is never trusted.
  const session = await stripeGet(`/checkout/sessions/${encodeURIComponent(sessionId)}?expand[]=payment_intent`, stripeSecret);
  const orderId = String(session?.metadata?.color_ring_order_id ?? "");
  if (!/^[0-9a-f-]{36}$/.test(orderId)) return { status: "rejected", reason: "not_color_ring" };
  const { data: row, error } = await db.from("color_ring_orders")
    .select("id,user_id,status,stripe_checkout_session_id").eq("id", orderId).maybeSingle();
  if (error) throw new Error("color_ring_read_failed");
  if (expectedUserId && row && row.user_id !== expectedUserId) return { status: "rejected", reason: "owner_mismatch" };
  const verdict = verifyPaidColorRingSession(session, row, stripeSecret.startsWith("sk_live_") || stripeSecret.startsWith("rk_live_"));
  if (!verdict.ok) return verdict.reason === "not_paid" ? { status: "not_paid" } : { status: "rejected", reason: verdict.reason };
  if (row.status === "paid") return { status: "already_recorded", orderId };
  const { data: updated, error: updateError } = await db.from("color_ring_orders")
    .update({ status: "paid", paid_at: new Date().toISOString(), ...verdict.evidence })
    .eq("id", orderId).eq("status", "awaiting_payment").eq("stripe_checkout_session_id", sessionId)
    .select("id");
  if (updateError) throw new Error("color_ring_record_failed");
  // Zero rows: a concurrent delivery recorded it first.
  return { status: updated?.length ? "recorded" : "already_recorded", orderId };
}
