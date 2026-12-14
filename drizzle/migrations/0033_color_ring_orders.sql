CREATE TABLE public.color_ring_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'awaiting_payment' CHECK (status IN ('awaiting_payment','paid')),
  fulfillment_status text NOT NULL DEFAULT 'unfulfilled' CHECK (fulfillment_status IN ('unfulfilled','fulfilled')),
  product_name text NOT NULL DEFAULT 'Color Ring',
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity = 1),
  amount_cents integer NOT NULL DEFAULT 5000,
  currency text NOT NULL DEFAULT 'usd',
  buyer_name text NOT NULL,
  buyer_email text NOT NULL,
  buyer_phone text NOT NULL,
  ship_address_1 text NOT NULL,
  ship_address_2 text NOT NULL DEFAULT '',
  ship_city text NOT NULL,
  ship_state text NOT NULL,
  ship_zip text NOT NULL,
  ship_country text NOT NULL DEFAULT 'US',
  stripe_checkout_session_id text UNIQUE,
  stripe_payment_intent_id text UNIQUE,
  stripe_charge_id text,
  stripe_customer_id text,
  amount_paid_cents integer,
  livemode boolean,
  paid_at timestamptz,
  fulfilled_at timestamptz,
  tracking_number text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT color_ring_paid_has_evidence CHECK (
    status <> 'paid' OR (stripe_checkout_session_id IS NOT NULL AND stripe_payment_intent_id IS NOT NULL AND amount_paid_cents = amount_cents AND paid_at IS NOT NULL)
  )
);

GRANT SELECT ON public.color_ring_orders TO authenticated;
GRANT UPDATE (fulfillment_status, fulfilled_at, tracking_number) ON public.color_ring_orders TO authenticated;
GRANT ALL ON public.color_ring_orders TO service_role;

ALTER TABLE public.color_ring_orders ENABLE ROW LEVEL SECURITY;

CREATE INDEX color_ring_orders_user_created_idx ON public.color_ring_orders (user_id, created_at DESC);

CREATE POLICY "Owners and admins read paid color ring orders"
ON public.color_ring_orders FOR SELECT TO authenticated
USING (status = 'paid' AND (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin'))));

CREATE POLICY "Admins update color ring fulfilment"
ON public.color_ring_orders FOR UPDATE TO authenticated
USING (status = 'paid' AND (select public.has_role((select auth.uid()), 'admin')))
WITH CHECK (status = 'paid' AND (select public.has_role((select auth.uid()), 'admin')));

CREATE TRIGGER color_ring_orders_updated_at BEFORE UPDATE ON public.color_ring_orders
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();