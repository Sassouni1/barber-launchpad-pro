import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { loadStripe, type Stripe } from "@stripe/stripe-js";
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";
import { ArrowLeft, CheckCircle2, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import colorRingImage from "@/assets/color-swatch-ring.png.asset.json";
import { z } from "zod";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuthContext } from "@/contexts/AuthContext";

const PRODUCT_NAME = "Color Ring";
const PRICE_LABEL = "$50.00";
const ROUTE = "/products/color-ring";

const STRIPE_PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string | undefined;
let stripePromise: Promise<Stripe | null> | null = null;
const getStripe = () => {
  if (!STRIPE_PUBLISHABLE_KEY) return null;
  if (!stripePromise) stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);
  return stripePromise;
};

const buyerSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(100),
  email: z.string().trim().email("Enter a valid email address.").max(255),
  phone: z.string().trim().max(40).refine((v) => v.replace(/\D/g, "").length >= 10, "Enter a valid phone number."),
  address1: z.string().trim().min(1, "Enter your street address.").max(150),
  address2: z.string().trim().max(150),
  city: z.string().trim().min(1, "Enter your city.").max(100),
  state: z.string().trim().regex(/^[A-Za-z]{2}$/, "Enter your two-letter state."),
  zip: z.string().trim().regex(/^\d{5}(-\d{4})?$/, "Enter a valid ZIP code."),
});
type Buyer = z.infer<typeof buyerSchema>;
type Step = "details" | "payment" | "verifying" | "success" | "unconfirmed";
type PaidOrder = {
  id: string; product_name: string; amount_paid_cents: number; buyer_name: string; buyer_email: string;
  ship_address_1: string; ship_address_2: string; ship_city: string; ship_state: string; ship_zip: string;
};

const emptyBuyer: Buyer = { name: "", email: "", phone: "", address1: "", address2: "", city: "", state: "", zip: "" };

async function functionError(error: any) {
  try { const body = await error?.context?.json?.(); if (body?.error) return String(body.error); } catch { /* ignore */ }
  return "";
}

export default function ColorRingCheckout() {
  const { user } = useAuthContext();
  const [step, setStep] = useState<Step>("details");
  const [form, setForm] = useState<Buyer>(emptyBuyer);
  const [errors, setErrors] = useState<Partial<Record<keyof Buyer, string>>>({});
  const [starting, setStarting] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [order, setOrder] = useState<PaidOrder | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.id) return;
    supabase.from("profiles").select("full_name,email,phone").eq("id", user.id).maybeSingle().then(({ data }) => {
      setForm((current) => ({
        ...current,
        name: current.name || data?.full_name || "",
        email: current.email || data?.email || user.email || "",
        phone: current.phone || data?.phone || "",
      }));
    });
  }, [user?.id, user?.email]);

  const verify = (id: string) => {
    setStep("verifying");
    supabase.functions.invoke("color-ring-checkout", { body: { action: "verify", sessionId: id } })
      .then(({ data, error }) => {
        if (error || !data?.paid || !data.order) { setStep("unconfirmed"); return; }
        setOrder(data.order);
        setStep("success");
      })
      .catch(() => setStep("unconfirmed"));
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("session_id");
    if (params.get("checkout") !== "success" || !id) return;
    window.history.replaceState({}, "", ROUTE);
    setSessionId(id);
    verify(id);
  }, []);

  const field = (key: keyof Buyer) => ({
    id: `cr-${key}`,
    value: form[key],
    "aria-invalid": Boolean(errors[key]),
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = key === "state" ? event.target.value.toUpperCase().slice(0, 2) : event.target.value;
      setForm((current) => ({ ...current, [key]: value }));
      setErrors((current) => ({ ...current, [key]: undefined }));
    },
  });

  const startPayment = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = buyerSchema.safeParse(form);
    if (!parsed.success) {
      const next: Partial<Record<keyof Buyer, string>> = {};
      for (const issue of parsed.error.issues) next[issue.path[0] as keyof Buyer] ??= issue.message;
      setErrors(next);
      toast.error("Please complete the highlighted fields.");
      return;
    }
    if (!getStripe()) { toast.error("Card payments are unavailable right now. Please contact Barber Launch support."); return; }
    setStarting(true);
    try {
      // Only buyer and shipping details are sent. The price is set by the server.
      const { data, error } = await supabase.functions.invoke("color-ring-checkout", { body: { action: "create", ...parsed.data } });
      if (error) throw new Error((await functionError(error)) || "Unable to start secure payment.");
      if (!data?.clientSecret) throw new Error("Unable to start secure payment.");
      setClientSecret(data.clientSecret);
      setStep("payment");
    } catch (error: any) {
      toast.error(error.message || "Unable to start secure payment.");
    } finally {
      setStarting(false);
    }
  };

  const paymentOptions = useMemo(() => (clientSecret ? { clientSecret } : null), [clientSecret]);

  const summary = (
    <div className="rounded-xl border border-border bg-secondary/30 p-4" data-testid="color-ring-summary">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Order summary</p>
      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="text-foreground">{PRODUCT_NAME} × 1</span>
        <span className="text-foreground">{PRICE_LABEL}</span>
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-base font-bold">
        <span className="text-foreground">Total</span>
        <span className="text-primary">{PRICE_LABEL} USD</span>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">One-time payment. No subscription.</p>
    </div>
  );

  const errorText = (key: keyof Buyer) => errors[key] && <p className="text-xs text-destructive">{errors[key]}</p>;

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <Link to="/products" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Browse Products
        </Link>

        {step === "verifying" && (
          <div className="glass-card flex items-center gap-3 p-6 text-foreground">
            <Loader2 className="h-5 w-5 animate-spin text-primary" /> Confirming your payment…
          </div>
        )}

        {step === "unconfirmed" && (
          <div className="glass-card space-y-4 p-6">
            <h1 className="text-xl font-bold text-foreground">We couldn't confirm your payment yet</h1>
            <p className="text-sm text-muted-foreground">
              No order has been recorded from this page. If your card was charged, your order will be recorded automatically once the payment is confirmed. You can check again, or contact Barber Launch support.
            </p>
            <div className="flex flex-wrap gap-3">
              {sessionId && <Button onClick={() => verify(sessionId)}>Check again</Button>}
              <Button variant="outline" onClick={() => setStep("details")}>Back to {PRODUCT_NAME}</Button>
            </div>
          </div>
        )}

        {step === "success" && order && (
          <div className="glass-card space-y-5 p-6" data-testid="color-ring-confirmation">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-7 w-7 flex-shrink-0 text-primary" />
              <div>
                <h1 className="text-2xl font-bold text-foreground">Payment received — your {order.product_name} is ordered</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  You paid ${(order.amount_paid_cents / 100).toFixed(2)} USD. Order reference {order.id.slice(0, 8).toUpperCase()}.
                </p>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-secondary/30 p-4 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Shipping to</p>
              <p className="mt-2 text-foreground">{order.buyer_name}</p>
              <p className="text-muted-foreground">{order.ship_address_1}{order.ship_address_2 ? `, ${order.ship_address_2}` : ""}</p>
              <p className="text-muted-foreground">{order.ship_city}, {order.ship_state} {order.ship_zip}</p>
            </div>
            <Button asChild variant="outline"><Link to="/products">Back to Browse Products</Link></Button>
          </div>
        )}

        {(step === "details" || step === "payment") && (
          <>
            <div className="glass-card overflow-hidden p-4">
              <div className="grid grid-cols-[128px_minmax(0,1fr)] items-start gap-3 sm:items-center sm:gap-4">
                <img
                  src={colorRingImage.url}
                  alt="Fan-shaped Color Ring hair color swatches"
                  width={128}
                  height={128}
                  className="h-32 w-32 rounded-lg border border-border object-cover"
                />
                <div>
                  <h1 className="text-2xl font-bold text-foreground">{PRODUCT_NAME}</h1>
                  <p className="mt-1 text-lg font-semibold text-primary">{PRICE_LABEL} <span className="text-sm font-normal text-muted-foreground">one-time</span></p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    A physical ring of hair color swatches for matching your clients' hair color before you order a system. Shipped to the address you enter below.
                  </p>
                </div>
              </div>
            </div>

            {step === "details" && (
              <form onSubmit={startPayment} noValidate className="glass-card space-y-5 p-6">
                <h2 className="text-lg font-bold text-foreground">Your details</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="cr-name">Full name</Label><Input autoComplete="name" maxLength={100} required {...field("name")} />{errorText("name")}</div>
                  <div className="space-y-1.5"><Label htmlFor="cr-email">Email</Label><Input type="email" autoComplete="email" maxLength={255} required {...field("email")} />{errorText("email")}</div>
                  <div className="space-y-1.5"><Label htmlFor="cr-phone">Phone</Label><Input type="tel" autoComplete="tel" maxLength={40} required {...field("phone")} />{errorText("phone")}</div>
                </div>
                <h2 className="text-lg font-bold text-foreground">Shipping address</h2>
                <div className="grid gap-4 sm:grid-cols-6">
                  <div className="space-y-1.5 sm:col-span-6"><Label htmlFor="cr-address1">Street address</Label><Input autoComplete="address-line1" maxLength={150} required {...field("address1")} />{errorText("address1")}</div>
                  <div className="space-y-1.5 sm:col-span-6"><Label htmlFor="cr-address2">Apartment, suite, etc. (optional)</Label><Input autoComplete="address-line2" maxLength={150} {...field("address2")} /></div>
                  <div className="space-y-1.5 sm:col-span-3"><Label htmlFor="cr-city">City</Label><Input autoComplete="address-level2" maxLength={100} required {...field("city")} />{errorText("city")}</div>
                  <div className="space-y-1.5 sm:col-span-1"><Label htmlFor="cr-state">State</Label><Input autoComplete="address-level1" maxLength={2} placeholder="CA" required {...field("state")} />{errorText("state")}</div>
                  <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="cr-zip">ZIP code</Label><Input autoComplete="postal-code" inputMode="numeric" maxLength={10} required {...field("zip")} />{errorText("zip")}</div>
                </div>
                <p className="text-xs text-muted-foreground">Ships within the United States.</p>
                {summary}
                <Button type="submit" className="w-full gap-2" disabled={starting}>
                  {starting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
                  Continue to secure payment — {PRICE_LABEL}
                </Button>
              </form>
            )}

            {step === "payment" && (
              <div className="glass-card space-y-5 p-6">
                <h2 className="text-lg font-bold text-foreground">Secure payment</h2>
                {summary}
                <div className="rounded-xl border border-border bg-secondary/30 p-4 text-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Shipping to</p>
                  <p className="mt-2 text-foreground">{form.name} · {form.phone}</p>
                  <p className="text-muted-foreground">{form.address1}{form.address2 ? `, ${form.address2}` : ""}, {form.city}, {form.state} {form.zip}</p>
                </div>
                <div className="overflow-hidden rounded-xl bg-white p-2">
                  {paymentOptions && getStripe() && (
                    <EmbeddedCheckoutProvider stripe={getStripe()!} options={paymentOptions}>
                      <EmbeddedCheckout className="min-h-[540px]" />
                    </EmbeddedCheckoutProvider>
                  )}
                </div>
                <Button variant="ghost" size="sm" className="-ml-2 text-primary" onClick={() => { setClientSecret(null); setStep("details"); toast.message("Payment cancelled. You have not been charged."); }}>
                  Cancel and edit details
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
