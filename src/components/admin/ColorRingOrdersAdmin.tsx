import { useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";

/** Paid Color Ring purchases for admins to ship. Unpaid checkouts never appear. */
export function ColorRingOrdersAdmin() {
  const queryClient = useQueryClient();
  const { data: orders = [], isLoading, isError } = useQuery({
    queryKey: ["color-ring-orders-admin"],
    staleTime: 300000,
    queryFn: async () => {
      const { data, error } = await supabase.from("color_ring_orders").select("*").eq("status", "paid").order("paid_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const setFulfilled = async (id: string, fulfilled: boolean) => {
    const { error } = await supabase.from("color_ring_orders")
      .update({ fulfillment_status: fulfilled ? "fulfilled" : "unfulfilled", fulfilled_at: fulfilled ? new Date().toISOString() : null })
      .eq("id", id);
    if (error) { toast.error("Could not update this order."); return; }
    queryClient.invalidateQueries({ queryKey: ["color-ring-orders-admin"] });
  };

  return (
    <section className="glass-card space-y-4 p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-foreground">Color Ring orders</h2>
        <Badge variant="secondary">{orders.filter((o) => o.fulfillment_status !== "fulfilled").length} to ship</Badge>
      </div>
      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {isError && <p className="text-sm text-destructive">Color Ring orders could not be loaded.</p>}
      {!isLoading && !isError && orders.length === 0 && <p className="text-sm text-muted-foreground">No paid Color Ring orders yet.</p>}
      <div className="space-y-3">
        {orders.map((o) => (
          <div key={o.id} className="rounded-lg border border-border bg-card p-4 text-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <p className="font-semibold text-foreground">{o.product_name} × {o.quantity} — ${((o.amount_paid_cents ?? 0) / 100).toFixed(2)} {o.currency.toUpperCase()} paid</p>
                <p className="text-foreground">{o.buyer_name} · {o.buyer_phone}</p>
                <p className="break-all text-muted-foreground">{o.buyer_email}</p>
                <p className="text-muted-foreground">{o.ship_address_1}{o.ship_address_2 ? `, ${o.ship_address_2}` : ""}, {o.ship_city}, {o.ship_state} {o.ship_zip}, {o.ship_country}</p>
                <p className="break-all text-xs text-muted-foreground">
                  Paid {o.paid_at ? format(new Date(o.paid_at), "MMM d, yyyy h:mm a") : "—"} · {o.stripe_payment_intent_id}{o.livemode === false ? " · TEST" : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={o.fulfillment_status === "fulfilled" ? "secondary" : "default"}>{o.fulfillment_status === "fulfilled" ? "Shipped" : "To ship"}</Badge>
                <Button size="sm" variant="outline" onClick={() => setFulfilled(o.id, o.fulfillment_status !== "fulfilled")}>
                  {o.fulfillment_status === "fulfilled" ? "Undo" : "Mark shipped"}
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
