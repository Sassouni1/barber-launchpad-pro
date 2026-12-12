import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuthContext } from '@/contexts/AuthContext';
import { format } from 'date-fns';
import { z } from 'zod';

const REQUEST_TYPES = [
  'Clips added',
  'Longer hair than standard',
  "Women's hair system",
  'Partial piece',
  'Full custom build',
  'Something else',
];

type RequestRow = {
  id: string;
  request_type: string;
  description: string;
  status: string;
  created_at: string;
  supplierStatus?: string;
};

const FIELD_CLASS =
  'bg-secondary/40 border-border/60 placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-primary/30';

export default function CustomHairSystemRequest() {
  const { user } = useAuthContext();
  const [submitting, setSubmitting] = useState(false);
  const [requests, setRequests] = useState<RequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState<string | null>(null);

  const [requestType, setRequestType] = useState('');
  const [hairLength, setHairLength] = useState('');
  const [baseDetails, setBaseDetails] = useState('');
  const [color, setColor] = useState('');
  const [curlOrWave, setCurlOrWave] = useState('');
  const [neededBy, setNeededBy] = useState('');
  const [description, setDescription] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  const loadRequests = async () => {
    const { data, error } = await supabase
      .from('custom_hair_system_requests')
      .select('id,request_type,description,status,created_at')
      .order('created_at', { ascending: false });
    if (error) { toast.error('Could not load your requests.'); setLoading(false); return; }
    const { data: deliveries, error: deliveryError } = await supabase.from('custom_hair_system_request_deliveries').select('request_id,status,updated_at').eq('channel','supplier_email');
    setRequests(((data as RequestRow[]) || []).map(r => {
      const delivery = deliveries?.find(d => d.request_id === r.id);
      const status = delivery?.status === 'sending' && Date.now() - new Date(delivery.updated_at).getTime() > 600000 ? 'uncertain' : delivery?.status;
      return { ...r, supplierStatus: deliveryError ? 'unknown' : status || 'pending' };
    }));
    setLoading(false);
  };

  useEffect(() => {
    loadRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!user) return;
    setContactEmail((prev) => prev || user.email || '');
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const fields = z.object({
      request_type: z.enum(REQUEST_TYPES as [string, ...string[]]), description: z.string().trim().min(1).max(5000),
      hair_length: z.string().max(500), base_details: z.string().max(500), color: z.string().max(500), curl_or_wave: z.string().max(500),
      contact_name: z.string().max(500), contact_email: z.union([z.literal(''), z.string().email().max(500)]), contact_phone: z.string().max(500),
    }).safeParse({ request_type: requestType, description, hair_length: hairLength, base_details: baseDetails, color, curl_or_wave: curlOrWave, contact_name: contactName, contact_email: contactEmail, contact_phone: contactPhone });
    if (!fields.success) { toast.error('Choose a request type, add details, and check your email and field lengths.'); return; }
    setSubmitting(true);
    try {
      const { data, error } = await supabase
        .from('custom_hair_system_requests')
        .insert({
          user_id: user.id,
          request_type: requestType,
          hair_length: hairLength || null,
          base_details: baseDetails || null,
          color: color || null,
          curl_or_wave: curlOrWave || null,
          needed_by: neededBy || null,
          description: description.trim(),
          contact_name: contactName || null,
          contact_email: contactEmail || null,
          contact_phone: contactPhone || null,
        })
        .select('id')
        .single();
      if (error) throw error;

      const { data: notification, error: notificationError } = await supabase.functions.invoke('notify-custom-hair-system-request', { body: { requestId: data.id } });
      if (!notificationError && notification?.supplierStatus === 'sent') {
        toast.success('Quote request emailed to New Times. Nothing will be made or shipped without approval.');
      } else {
        toast.warning('Request saved. Supplier email is not confirmed; check the delivery status below.');
      }
      setRequestType('');
      setHairLength('');
      setBaseDetails('');
      setColor('');
      setCurlOrWave('');
      setNeededBy('');
      setDescription('');
      setContactName('');
      setContactPhone('');
      loadRequests();
    } catch (err) {
      console.error(err);
      toast.error('Could not save your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const retryDelivery = async (id: string) => {
    setRetrying(id);
    try {
      const { data, error } = await supabase.functions.invoke('notify-custom-hair-system-request', { body: { requestId: id } });
      if (!error && data?.supplierStatus === 'sent') toast.success('Quote request emailed to New Times.');
      else toast.warning('Supplier email is not confirmed. Check the delivery status.');
    } finally { await loadRequests(); setRetrying(null); }
  };
  const deliveryLabel = (status?: string) => ({ sent: 'Quote emailed to New Times', pending: 'Supplier email pending — not yet confirmed', failed: 'Supplier email failed — not sent', sending: 'Supplier email in progress — not yet confirmed', uncertain: 'Supplier email outcome unknown — contact Support before retrying', unknown: 'Supplier email status unavailable — not confirmed' }[status || 'pending']);

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary" />
            Request a Custom Order
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            For pieces outside the standard hair-system order form, including women's hair, clips, partials,
            and special lengths or bases. Tell us what you need and we'll send you a quote before anything is ordered.
          </p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <Link to="/order-hair-system" className="font-medium text-primary underline underline-offset-4 hover:text-primary/80">
              Placing a standard order? Use Order Hair System
            </Link>
            <a href="https://thebarberlaunch.com/womens-hair" target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline underline-offset-4 hover:text-primary/80">
              View women's hair catalogue
            </a>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Tell us what you need</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="request-type">What do you need? *</Label>
                <Select value={requestType} onValueChange={setRequestType}>
                  <SelectTrigger id="request-type" className={FIELD_CLASS}>
                    <SelectValue placeholder="Choose the closest option" />
                  </SelectTrigger>
                  <SelectContent>
                    {REQUEST_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="hair-length">Hair length</Label>
                  <Input maxLength={500} id="hair-length" value={hairLength} onChange={(e) => setHairLength(e.target.value)} placeholder="e.g. 14 inches" className={FIELD_CLASS} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="base-details">Base / size</Label>
                  <Input maxLength={500} id="base-details" value={baseDetails} onChange={(e) => setBaseDetails(e.target.value)} placeholder="e.g. skin, 8x10 partial" className={FIELD_CLASS} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="color">Color</Label>
                  <Input maxLength={500} id="color" value={color} onChange={(e) => setColor(e.target.value)} placeholder="e.g. 1B with 10% grey" className={FIELD_CLASS} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="curl">Curl or wave</Label>
                  <Input maxLength={500} id="curl" value={curlOrWave} onChange={(e) => setCurlOrWave(e.target.value)} placeholder="e.g. light wave" className={FIELD_CLASS} />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Describe the request *</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={5}
                  maxLength={5000}
                  placeholder="Anything that matters: clips, hairline, density, who it's for, reference photos you can send."
                  className={FIELD_CLASS}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="needed-by">Needed by</Label>
                  <Input maxLength={500} id="needed-by" type="date" value={neededBy} onChange={(e) => setNeededBy(e.target.value)} className={FIELD_CLASS} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-name">Your name</Label>
                  <Input maxLength={500} id="contact-name" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Full name" className={FIELD_CLASS} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-email">Email</Label>
                  <Input maxLength={500} id="contact-email" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className={FIELD_CLASS} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-phone">Phone</Label>
                  <Input maxLength={500} id="contact-phone" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="(555) 555-5555" className={FIELD_CLASS} />
                </div>
              </div>

              <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
                {submitting ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" />Sending…</>) : 'Send request'}
              </Button>
              <p className="text-xs text-muted-foreground">
                Nothing is charged here. Custom pieces are quoted first, then you get a payment link.
              </p>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Your requests</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center gap-2 text-muted-foreground text-sm"><Loader2 className="w-4 h-4 animate-spin" />Loading…</div>
            ) : requests.length === 0 ? (
              <p className="text-sm text-muted-foreground">No custom requests yet.</p>
            ) : (
              <div className="space-y-3">
                {requests.map((r) => (
                  <div key={r.id} className="rounded-lg border border-border/60 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-medium text-sm">{r.request_type}</span>
                      <Badge variant="secondary" className="capitalize">{r.status}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-3">{r.description}</p>
                    <p className="text-sm font-medium mt-2" role="status">{deliveryLabel(r.supplierStatus)}</p>
                    {['pending', 'failed'].includes(r.supplierStatus || '') && (
                      <Button variant="outline" size="sm" className="mt-2" disabled={retrying === r.id} onClick={() => retryDelivery(r.id)}>
                        {retrying === r.id ? 'Sending…' : 'Retry supplier email'}
                      </Button>
                    )}
                    <p className="text-xs text-muted-foreground mt-2">
                      {format(new Date(r.created_at), 'MMM d, yyyy')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
