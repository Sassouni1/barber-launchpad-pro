// Color Ring ($50 one-time) embedded checkout for signed-in members.
// The amount is fixed on the server; an order becomes "paid" only after Stripe
// confirms it, on the buyer's return or through the signed webhook.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { hairSystemStripeKey } from "../_shared/hairSystemFulfillment.ts";
import { COLOR_RING_AMOUNT_CENTS, COLOR_RING_CURRENCY, COLOR_RING_PRODUCT_NAME, colorRingCheckoutParams, parseColorRingBuyer } from "../_shared/colorRing.ts";
import { recordPaidColorRing } from "../_shared/colorRingRuntime.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" } });

const DEFAULT_ORIGIN = "https://member.thebarberlaunch.com";
function returnOrigin(header: string | null) {
  try {
    const url = new URL(header || "");
    if (url.hostname === "member.thebarberlaunch.com" || url.hostname.endsWith(".lovable.app") || url.hostname === "localhost") return url.origin;
  } catch { /* fall through */ }
  return DEFAULT_ORIGIN;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization) return reply({ error: "You must be signed in to checkout." }, 401);
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const auth = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authorization } } });
    const { data: { user }, error: authError } = await auth.auth.getUser();
    if (authError || !user) return reply({ error: "You must be signed in to checkout." }, 401);

    const secret = hairSystemStripeKey();
    if (!secret) return reply({ error: "Payments are not configured." }, 503);
    const admin = createClient(supabaseUrl, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

    let body: Record<string, unknown>;
    try { body = await req.json(); } catch { return reply({ error: "Invalid request." }, 400); }

    if (body.action === "verify") {
      const sessionId = String(body.sessionId ?? "").slice(0, 120);
      let result;
      try { result = await recordPaidColorRing(admin, sessionId, secret, user.id); }
      catch (e) { console.error("color ring verify failed", e instanceof Error ? e.message : "unknown"); return reply({ error: "We could not verify this payment yet." }, 503); }
      if (result.status === "not_paid") return reply({ paid: false });
      if (result.status === "rejected") { console.warn("color ring verify rejected", result.reason); return reply({ error: "Unable to verify this checkout." }, 400); }
      const { data: order } = await admin.from("color_ring_orders")
        .select("id,product_name,amount_paid_cents,currency,buyer_name,buyer_email,ship_address_1,ship_address_2,ship_city,ship_state,ship_zip,paid_at")
        .eq("id", result.orderId).eq("user_id", user.id).eq("status", "paid").maybeSingle();
      return reply({ paid: true, order });
    }

    if (body.action !== "create") return reply({ error: "Invalid request." }, 400);
    const parsed = parseColorRingBuyer(body);
    if (!parsed.ok) return reply({ error: parsed.error }, 400);

    // Abandoned attempts older than two days can no longer be paid (sessions expire in one hour).
    await admin.from("color_ring_orders").delete().eq("user_id", user.id).eq("status", "awaiting_payment")
      .lt("created_at", new Date(Date.now() - 2 * 86400_000).toISOString());

    const { data: draft, error: draftError } = await admin.from("color_ring_orders")
      .insert({ user_id: user.id, ...parsed.buyer }).select("id").single();
    if (draftError || !draft?.id) throw new Error("draft_failed");

    const { data: billing } = await admin.from("member_billing_profiles").select("stripe_customer_id").eq("customer_id", user.id).maybeSingle();
    const form = colorRingCheckoutParams({
      orderId: draft.id, userId: user.id, email: parsed.buyer.buyer_email,
      customerId: (billing?.stripe_customer_id as string | null) ?? null,
      returnUrl: `${returnOrigin(req.headers.get("origin"))}/products/color-ring?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    });
    form.set("expires_at", String(Math.floor(Date.now() / 1000) + 3600));
    const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/x-www-form-urlencoded", "Idempotency-Key": `color_ring_${draft.id}` },
      body: form,
    });
    const session = await response.json();
    if (!response.ok || !session.client_secret || !session.id || session.amount_total !== COLOR_RING_AMOUNT_CENTS) {
      console.error("color ring session failed", session?.error?.code ?? response.status);
      await admin.from("color_ring_orders").delete().eq("id", draft.id).eq("status", "awaiting_payment");
      return reply({ error: "Unable to start secure payment." }, 502);
    }
    const { error: linkError } = await admin.from("color_ring_orders").update({ stripe_checkout_session_id: session.id }).eq("id", draft.id).eq("status", "awaiting_payment");
    if (linkError) return reply({ error: "Unable to start secure payment." }, 502);
    return reply({ clientSecret: session.client_secret, item: COLOR_RING_PRODUCT_NAME, amountCents: COLOR_RING_AMOUNT_CENTS, currency: COLOR_RING_CURRENCY });
  } catch (error) {
    console.error("color ring checkout error", error instanceof Error ? error.message : "unknown");
    return reply({ error: "Unable to start checkout." }, 500);
  }
});
