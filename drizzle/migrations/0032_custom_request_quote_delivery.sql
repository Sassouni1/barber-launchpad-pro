-- No historical submissions are dispatched or backfilled.
CREATE TABLE public.custom_hair_system_request_deliveries (
 request_id uuid NOT NULL REFERENCES public.custom_hair_system_requests(id) ON DELETE CASCADE,
 channel text NOT NULL CHECK (channel IN ('supplier_email','chris_sms')),
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','sending','sent','failed','uncertain')),
 attempts integer NOT NULL DEFAULT 0,
 provider_message_id text,
 last_error text,
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (request_id,channel)
);
GRANT SELECT ON public.custom_hair_system_request_deliveries TO authenticated;
GRANT ALL ON public.custom_hair_system_request_deliveries TO service_role;
ALTER TABLE public.custom_hair_system_request_deliveries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners and admins read custom request delivery" ON public.custom_hair_system_request_deliveries FOR SELECT TO authenticated
 USING (request_id IN (SELECT id FROM public.custom_hair_system_requests WHERE user_id=(select auth.uid())) OR (select public.has_role((select auth.uid()),'admin')));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.custom_hair_system_requests TO authenticated;
GRANT ALL ON public.custom_hair_system_requests TO service_role;
CREATE FUNCTION public.enqueue_custom_request_delivery() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 INSERT INTO public.custom_hair_system_request_deliveries(request_id,channel) VALUES (NEW.id,'supplier_email'),(NEW.id,'chris_sms');
 RETURN NEW;
END $$;
CREATE TRIGGER enqueue_custom_request_delivery AFTER INSERT ON public.custom_hair_system_requests FOR EACH ROW EXECUTE FUNCTION public.enqueue_custom_request_delivery();
CREATE FUNCTION public.claim_custom_request_delivery(_request_id uuid,_channel text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE d public.custom_hair_system_request_deliveries%ROWTYPE;
BEGIN
 IF _channel NOT IN ('supplier_email','chris_sms') THEN RAISE EXCEPTION 'invalid_channel'; END IF;
 INSERT INTO public.custom_hair_system_request_deliveries(request_id,channel) VALUES (_request_id,_channel) ON CONFLICT DO NOTHING;
 SELECT * INTO d FROM public.custom_hair_system_request_deliveries WHERE request_id=_request_id AND channel=_channel FOR UPDATE;
 IF d.status='sending' AND d.updated_at < now()-interval '10 minutes' THEN
  UPDATE public.custom_hair_system_request_deliveries SET status='uncertain',last_error='outcome_unknown',updated_at=now() WHERE request_id=_request_id AND channel=_channel;
  RETURN 'uncertain';
 END IF;
 IF d.status IN ('sent','sending','uncertain') THEN RETURN d.status; END IF;
 UPDATE public.custom_hair_system_request_deliveries SET status='sending',attempts=attempts+1,last_error=NULL,updated_at=now() WHERE request_id=_request_id AND channel=_channel;
 RETURN 'claimed';
END $$;
REVOKE ALL ON FUNCTION public.claim_custom_request_delivery(uuid,text) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_custom_request_delivery(uuid,text) TO service_role;
REVOKE ALL ON FUNCTION public.enqueue_custom_request_delivery() FROM public,anon,authenticated;
CREATE FUNCTION public.validate_custom_request_specs() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE k text; v text;
BEGIN
 IF NEW.request_type NOT IN ('Clips added','Longer hair than standard','Women''s hair system','Partial piece','Full custom build','Something else') OR length(btrim(NEW.description)) NOT BETWEEN 1 AND 5000 THEN RAISE EXCEPTION 'Invalid request type or description'; END IF;
 FOREACH k IN ARRAY ARRAY['hair_length','base_details','color','curl_or_wave','contact_name','contact_email','contact_phone'] LOOP
  v:=to_jsonb(NEW)->>k;
  IF length(v)>500 THEN RAISE EXCEPTION 'Request field too long'; END IF;
 END LOOP;
 IF coalesce(NEW.contact_email,'')<>'' AND NEW.contact_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' THEN RAISE EXCEPTION 'Invalid contact email'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER validate_custom_request_specs BEFORE INSERT OR UPDATE ON public.custom_hair_system_requests FOR EACH ROW EXECUTE FUNCTION public.validate_custom_request_specs();
