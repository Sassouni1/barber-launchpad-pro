// Dedicated signed Stripe webhook for non-GHL hair system order checkouts.
//
// Stripe is the sole source of truth for those checkouts. GHL payment-link
// PaymentIntents are acknowledged here but fulfilled only by hair-system-kit's
// fresh GHL order + transaction receiver, so Stripe retries cannot duplicate them.
//
// Required secrets:
//   HAIR_SYSTEM_STRIPE_WEBHOOK_SECRET  signing secret of this Stripe endpoint
//   Stripe key: hairSystemStripeKey() — identical resolution to hair-system-checkout
//   Marketplace OAuth connection (ghl_oauth_tokens) for email and SMS delivery
// Optional:
//   HAIR_SYSTEM_SUPPLIER_EMAIL         overrides the default supplier recipient
//   HAIR_SYSTEM_SUPPLIER_FROM          overrides the preferred sender address

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { fulfillPaidSession, hairSystemStripeKey, loadExpandedSession, loadFulfillmentCutover } from "../_shared/hairSystemFulfillment.ts";
import { automaticFulfillmentAllowed } from "../_shared/hairSystemFulfillmentLogic.ts";
import { kitPaymentEvent } from "../_shared/hairSystemKit/stripeEvent.ts";
import { COLOR_RING_PURCHASE_TAG } from "../_shared/colorRing.ts";
import { recordPaidColorRing } from "../_shared/colorRingRuntime.ts";

const encoder = new TextEncoder();

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

/** Standard Stripe `t=`/`v1=` signature check with 5 minute replay window. */
async function verifySignature(payload: string, header: string, secret: string) {
  const parts = Object.fromEntries(
    header.split(",").map((p) => {
      const [k, v] = p.split("=");
      return [k?.trim(), v];
    }),
  ) as Record<string, string>;
  const timestamp = parts["t"];
  const signature = parts["v1"];
  if (!timestamp || !signature) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, encoder.encode(`${timestamp}.${payload}`));
  const expected = [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
  if (expected.length !== signature.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  return diff === 0;
}

async function sha256(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function stripeGet(path: string, secret: string) {
  const res = await fetch(`https://api.stripe.com/v1${path}`, {
    headers: { Authorization: `Bearer ${secret}` },
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body?.error?.message ?? `stripe_http_${res.status}`);
  return body;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const envSecret = Deno.env.get("HAIR_SYSTEM_STRIPE_WEBHOOK_SECRET") ?? "";
  const stripeSecret = hairSystemStripeKey();
  if (!stripeSecret) return json({ error: "Stripe not configured." }, 503);

  const db = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } },
  );

  // Signing secret created by the admin API repair, stored encrypted in the
  // database. Checked first; the legacy env secret stays as a fallback.
  const secrets: string[] = [];
  try {
    const { data: ref } = await db.from("app_settings").select("value").eq("key", "hair_system_webhook_secret_ref").maybeSingle();
    const secretId = (ref?.value as any)?.secret_id;
    const encKey = Deno.env.get("GHL_ENCRYPTION_KEY");
    if (secretId && encKey) {
      const { data: dec } = await db.rpc("decrypt_token", { token_id: secretId, encryption_key: encKey });
      if (typeof dec === "string" && dec.startsWith("whsec_")) secrets.push(dec);
    }
  } catch { /* fall back to env secret */ }
  if (envSecret) secrets.push(envSecret);
  if (!secrets.length) {
    console.error("hair-system webhook signing secret missing");
    return json({ error: "Webhook not configured." }, 503);
  }

  const payload = await req.text();
  const sigHeader = req.headers.get("stripe-signature") ?? "";
  let ok = false;
  for (const s of secrets) { if (await verifySignature(payload, sigHeader, s)) { ok = true; break; } }


  // Durable delivery evidence (platform logs roll over quickly). Never stores
  // the payload, signature or any secret.
  let peek: any = {};
  try { peek = JSON.parse(payload); } catch { /* ignore */ }
  const tMatch = sigHeader.match(/(?:^|,)\s*t=(\d+)/);
  const skew = tMatch ? Math.round(Date.now() / 1000 - Number(tMatch[1])) : null;
  const epTag = (new URL(req.url).searchParams.get("ep") ?? "").replace(/[^a-z0-9_-]/gi, "").slice(0, 20);
  const record = (outcome: string) =>
    db.from("hair_system_webhook_attempts").insert({
      event_id: typeof peek?.id === "string" ? peek.id.slice(0, 80) : null,
      event_type: typeof peek?.type === "string" ? peek.type.slice(0, 80) : null,
      signature_header_present: Boolean(sigHeader),
      signature_valid: ok,
      timestamp_skew_seconds: skew,
      outcome: epTag ? `${outcome}@${epTag}` : outcome,
      user_agent: (req.headers.get("user-agent") ?? "").slice(0, 120),
    }).then(() => undefined, () => undefined);

  if (!ok) {
    console.warn("hair-system webhook rejected: signature did not match HAIR_SYSTEM_STRIPE_WEBHOOK_SECRET");
    await record(sigHeader ? "rejected_signature_mismatch" : "rejected_no_signature");
    return json({ error: "Invalid signature." }, 400);
  }

  const event = peek;
  if (!event?.id) {
    await record("invalid_payload");
    return json({ error: "Invalid payload." }, 400);
  }
  // Production endpoint accepts live events only; test mode has its own endpoint.
  if (event.livemode !== true) {
    await record("rejected_test_mode");
    return json({ error: "Test-mode events are not accepted here." }, 400);
  }

  // GHL payment-link orders are proved and fulfilled only by hair-system-kit.
  // Acknowledge Stripe retries without reads, writes, enrollment claims or sends.
  if (event.type === "payment_intent.succeeded") {
    const match = kitPaymentEvent(event);
    if (!match) { await record("ignored_non_kit_payment"); return json({ received: true, ignored: "non_kit_payment" }); }
    await record("ignored_ghl_payment_link");
    return json({ received: true, ignored: "ghl_payment_link", fulfillment: "hair-system-kit" });
  }

  const handled = ["checkout.session.completed", "checkout.session.async_payment_succeeded"];
  if (!handled.includes(event.type)) { await record("ignored_type"); return json({ received: true, ignored: event.type }); }

  const session = event.data?.object ?? {};

  // Color Ring purchases are a separate product: recorded from a fresh Stripe
  // read, never touching hair-system claims, holds, cutover or notifications.
  // A repeated delivery finds the order already paid and changes nothing.
  if (session.metadata?.purchase === COLOR_RING_PURCHASE_TAG) {
    try {
      const result = await recordPaidColorRing(db, String(session.id ?? ""), stripeSecret);
      await record(`color_ring_${result.status}${result.status === "rejected" ? `_${result.reason}` : ""}`.slice(0, 60));
      return json({ received: true, color_ring: result.status });
    } catch (e) {
      console.error("color ring webhook error", e instanceof Error ? e.message : "unknown");
      await record("color_ring_error");
      return json({ error: "Processing failed." }, 500);
    }
  }

  const orderIds = String(session.metadata?.order_ids ?? "").split(",").map((s: string) => s.trim()).filter(Boolean);
  const hasDraft = Boolean(String(session.metadata?.draft_id ?? "").trim());
  // Not one of our hair system checkouts (affiliate/enrollment sessions carry other metadata).
  if (!orderIds.length && !hasDraft) { await record("ignored_no_order_ids"); return json({ received: true, ignored: "no_order_ids" }); }
  if (session.payment_status !== "paid") { await record("ignored_not_paid"); return json({ received: true, ignored: "not_paid" }); }

  // Historical cutover guard runs before anything else: pre-cutover or excluded
  // orders are acknowledged (200, Stripe stops retrying) and never claimed.
  const gate = automaticFulfillmentAllowed(session.created, orderIds, await loadFulfillmentCutover(db));
  if (!gate.ok) {
    await record(`skipped_${gate.reason}`);
    return json({ received: true, skipped: gate.reason });
  }

  // Admin hold: verified events are acknowledged as "retry later" without
  // claiming or sending anything, so Stripe keeps them for the paused replay.
  const { data: hold } = await db.from("app_settings").select("value").eq("key", "hair_system_fulfillment_hold").maybeSingle();
  if (hold?.value === true) {
    await record("held_verified");
    return json({ received: false, held: true }, 503);
  }
  await record("processing");


  // Durable, atomic claim — a duplicate delivery never re-sends anything.
  const { data: claim, error: claimError } = await db.rpc("hair_system_claim_webhook_event", {
    _event_id: event.id,
    _event_type: event.type,
    _livemode: Boolean(event.livemode),
    _digest: await sha256(payload),
  });
  if (claimError) {
    console.error("hair-system webhook claim failed", claimError.message);
    return json({ error: "Could not claim event." }, 500);
  }
  if (claim === "duplicate") return json({ received: true, duplicate: true });
  if (claim === "in_progress") return json({ received: false, retry: true }, 409);

  try {
    // Re-fetch from Stripe with the SAME key as checkout; the shared pipeline
    // re-verifies paid status and runs CRM sync + supplier/receipt/SMS once.
    const fullSession = await loadExpandedSession(String(session.id), stripeSecret);
    const result = await fulfillPaidSession(db, fullSession, {
      eventId: String(event.id),
      stripeSecret,
      syncSavedCard: true,
      mode: "automatic",
    });
    if (result.skipped) {
      await record(`skipped_${result.skipped}`);
      await db.from("hair_system_webhook_events").update({ status: "done", processed_at: new Date().toISOString() }).eq("event_id", event.id);
      return json({ received: true, skipped: result.skipped });
    }
    console.log("hair-system fulfillment", JSON.stringify(result.outcomes));
    if (result.anyFailed) throw new Error("one_or_more_notifications_failed");

    await db
      .from("hair_system_webhook_events")
      .update({ status: "done", processed_at: new Date().toISOString() })
      .eq("event_id", event.id);

    return json({ received: true, orders: result.orderIds.length, outcomes: result.outcomes });
  } catch (e) {
    console.error("hair-system webhook error", e instanceof Error ? e.message : e);
    // Release the claim so Stripe's retry can reprocess; per-channel logs keep
    // already-sent messages from going out twice.
    await db
      .from("hair_system_webhook_events")
      .update({ status: "failed", created_at: new Date(Date.now() - 11 * 60 * 1000).toISOString() })
      .eq("event_id", event.id);
    return json({ error: "Processing failed." }, 500);
  }
});
