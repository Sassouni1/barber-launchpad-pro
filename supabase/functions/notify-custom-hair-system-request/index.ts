import { createClient, type SupabaseClient as BaseSupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

import { corsHeaders } from 'npm:@supabase/supabase-js@2.120.0/cors';
import { z } from 'npm:zod@3.25.76';
import { sendSupplierEmail, DEFAULT_SUPPLIER_EMAIL } from '../_shared/hairSystemNotifications.ts';
import { buildQuoteEmail, deliverOnce, type DeliveryStatus } from './quote.ts';

const APP_URL = "https://member.thebarberlaunch.com";
const GHL_BASE = "https://services.leadconnectorhq.com";
const GHL_TOKEN_URL = "https://services.leadconnectorhq.com/oauth/token";
const CHRIS_PHONE = "7276374672";

const GHL_HEADERS = (apiKey: string) => ({
  Authorization: `Bearer ${apiKey}`,
  "Content-Type": "application/json",
  Accept: "application/json",
  Version: "2021-07-28",
});

type SupabaseClient = BaseSupabaseClient<any, any, any>;

type GhlTokenRecord = {
  id: string;
  access_token_id: string;
  refresh_token_id: string;
  expires_at: string;
  location_id: string;
};

async function refreshToken(supabase: SupabaseClient, tokenRecord: GhlTokenRecord, encryptionKey: string): Promise<string> {
  const clientId = Deno.env.get("GHL_CLIENT_ID") ?? "";
  const clientSecret = Deno.env.get("GHL_CLIENT_SECRET") ?? "";

  const { data: currentRefreshToken } = await supabase.rpc("decrypt_token", {
    token_id: tokenRecord.refresh_token_id,
    encryption_key: encryptionKey,
  });

  const tokenRes = await fetch(GHL_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: "refresh_token",
      refresh_token: currentRefreshToken as string,
    }),
  });

  if (!tokenRes.ok) {
    throw new Error(`GHL refresh failed: ${tokenRes.status} ${await tokenRes.text()}`);
  }

  const tokenData = await tokenRes.json();

  await supabase.from("app_secrets").delete().eq("id", tokenRecord.access_token_id);
  await supabase.from("app_secrets").delete().eq("id", tokenRecord.refresh_token_id);

  const { data: newAccessId } = await supabase.rpc("store_encrypted_token", {
    token_value: tokenData.access_token,
    encryption_key: encryptionKey,
  });
  const { data: newRefreshId } = await supabase.rpc("store_encrypted_token", {
    token_value: tokenData.refresh_token,
    encryption_key: encryptionKey,
  });

  await supabase
    .from("ghl_oauth_tokens")
    .update({
      access_token_id: newAccessId,
      refresh_token_id: newRefreshId,
      expires_at: new Date(Date.now() + (tokenData.expires_in || 86400) * 1000).toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", tokenRecord.id);

  return tokenData.access_token;
}

async function getAccessToken(supabase: SupabaseClient): Promise<{ accessToken: string; locationId: string }> {
  const directToken =
    Deno.env.get("GHL_ACCESS_TOKEN") ||
    Deno.env.get("GHL_PRIVATE_INTEGRATION_TOKEN") ||
    Deno.env.get("GHL_API_KEY");
  const directLocationId = Deno.env.get("GHL_LOCATION_ID");
  if (directToken && directLocationId) {
    return { accessToken: directToken, locationId: directLocationId };
  }

  const encryptionKey = Deno.env.get("GHL_ENCRYPTION_KEY");
  if (!encryptionKey) throw new Error("GHL is not configured.");

  const { data: tokenRecord, error } = await supabase
    .from("ghl_oauth_tokens")
    .select("*")
    .limit(1)
    .maybeSingle();
  if (error || !tokenRecord) throw new Error("No GHL OAuth connection found");

  if (new Date(tokenRecord.expires_at as string).getTime() - Date.now() < 5 * 60 * 1000) {
    const accessToken = await refreshToken(supabase, tokenRecord as unknown as GhlTokenRecord, encryptionKey);
    return { accessToken, locationId: tokenRecord.location_id as string };
  }

  const { data: accessToken, error: decErr } = await supabase.rpc("decrypt_token", {
    token_id: tokenRecord.access_token_id,
    encryption_key: encryptionKey,
  });
  if (decErr || !accessToken) throw new Error("Failed to decrypt GHL access token");

  return { accessToken: accessToken as string, locationId: tokenRecord.location_id as string };
}

async function resolveChrisContactId(accessToken: string, locationId: string): Promise<string> {
  const configured = Deno.env.get("GHL_CHRIS_CONTACT_ID");
  if (configured) return configured;

  const searchUrl = `${GHL_BASE}/contacts/?locationId=${encodeURIComponent(locationId)}&query=${encodeURIComponent(CHRIS_PHONE)}`;
  const searchRes = await fetch(searchUrl, { headers: GHL_HEADERS(accessToken) });
  if (searchRes.ok) {
    const data = await searchRes.json();
    const contact = Array.isArray(data.contacts) ? data.contacts[0] : null;
    if (contact?.id) return contact.id;
  }

  const createRes = await fetch(`${GHL_BASE}/contacts/`, {
    method: "POST",
    headers: GHL_HEADERS(accessToken),
    body: JSON.stringify({ locationId, firstName: "Chris", lastName: "Sassouni", phone: CHRIS_PHONE }),
  });
  if (!createRes.ok) throw new Error(`Failed to create/find Chris contact: ${createRes.status} ${await createRes.text()}`);
  const created = await createRes.json();
  const contactId = created.contact?.id || created.id;
  if (!contactId) throw new Error("GHL create contact response missing id");
  return contactId;
}

async function sendSms(supabase: SupabaseClient, message: string) {
  const { accessToken, locationId } = await getAccessToken(supabase);
  const contactId = await resolveChrisContactId(accessToken, locationId);
  const smsRes = await fetch(`${GHL_BASE}/conversations/messages`, {
    method: "POST",
    headers: GHL_HEADERS(accessToken),
    body: JSON.stringify({ type: "SMS", contactId, message, phone: CHRIS_PHONE }),
  });
  if (!smsRes.ok) throw new Error('sms_send_outcome_unknown');
  const result = await smsRes.json().catch(() => ({}));
  return { ok: true as const, messageId: result.messageId ?? result.id ?? null };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    if (req.method !== 'POST') return new Response(JSON.stringify({ error: 'method_not_allowed' }), { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    const parsed = z.object({ requestId: z.string().uuid() }).strict().safeParse(await req.json().catch(() => null));
    if (!parsed.success) return new Response(JSON.stringify({ error: 'invalid_request' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    const { requestId } = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    // Identify the caller from their own JWT; never trust the body for identity.
    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    if (!token) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const { data: userData } = await supabase.auth.getUser(token);
    const callerId = userData.user?.id;
    if (!callerId) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: request, error: reqErr } = await supabase
      .from("custom_hair_system_requests")
      .select("id,user_id,request_type,hair_length,base_details,color,curl_or_wave,needed_by,description,contact_name,contact_email,contact_phone")
      .eq("id", requestId)
      .maybeSingle();
    if (reqErr || !request) throw reqErr || new Error("Request not found");
    if (request.user_id !== callerId) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name,email,phone")
      .eq("id", callerId)
      .maybeSingle();

    const lines = [
      "CUSTOM_HAIR_SYSTEM_REQUEST",
      "Member requested a custom/special hair system",
      `Member: ${profile?.full_name || request.contact_name || "Unknown"} <${profile?.email || request.contact_email || "unknown"}>`,
      `Type: ${request.request_type}`,
      request.hair_length ? `Length: ${request.hair_length}` : null,
      request.base_details ? `Base/size: ${request.base_details}` : null,
      request.color ? `Color: ${request.color}` : null,
      request.curl_or_wave ? `Curl/wave: ${request.curl_or_wave}` : null,
      request.needed_by ? `Needed by: ${request.needed_by}` : null,
      request.contact_phone ? `Phone: ${request.contact_phone}` : null,
      `Details: ${request.description}`,
      `Admin URL: ${APP_URL}/admin/members`,
    ].filter(Boolean) as string[];

    const store = (channel: string) => ({
      claim: async () => {
        const { data, error } = await supabase.rpc('claim_custom_request_delivery', { _request_id: requestId, _channel: channel });
        if (error) throw new Error('delivery_claim_failed');
        return String(data);
      },
      finish: async (status: DeliveryStatus, messageId: string | null) => {
        const { error } = await supabase.from('custom_hair_system_request_deliveries').update({ status, provider_message_id: messageId, last_error: status === 'uncertain' ? 'outcome_unknown_manual_review' : status === 'failed' ? 'not_sent_safe_to_retry' : null, updated_at: new Date().toISOString() }).eq('request_id',requestId).eq('channel',channel).eq('status','sending');
        if (error) throw new Error('delivery_status_save_failed');
      },
    });
    // Independent claims: supplier outages never suppress Chris's existing SMS.
    const outcomes = await Promise.allSettled([
      deliverOnce(store('supplier_email'), () => sendSupplierEmail(supabase, {
        to: DEFAULT_SUPPLIER_EMAIL,
        subject: `QUOTE REQUEST ONLY — Custom hair system — ${requestId}`,
        html: buildQuoteEmail(request, { name: profile?.full_name || request.contact_name || 'Not provided', email: userData.user?.email || profile?.email || request.contact_email || 'Not provided', phone: profile?.phone || request.contact_phone || 'Not provided' }),
      })),
      deliverOnce(store('chris_sms'), () => sendSms(supabase, lines.join("\n"))),
    ]);
    const supplierStatus = outcomes[0].status === 'fulfilled' ? outcomes[0].value : 'pending';
    const smsStatus = outcomes[1].status === 'fulfilled' ? outcomes[1].value : 'pending';
    return new Response(JSON.stringify({ success: supplierStatus === 'sent', requestId, supplierStatus, smsStatus }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("notify-custom-hair-system-request: request failed");
    return new Response(
      JSON.stringify({ error: "request_notification_failed" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
