import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  CreditCard,
  ExternalLink,
  Copy,
  Check,
  Loader2,
  RefreshCw,
  AlertTriangle,
  Sparkles,
  Plus,
  DollarSign,
  Undo2,
  Receipt,
  RotateCcw,
  XCircle,
  Users,
  Zap,

} from 'lucide-react';

import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { createStripeInvoker, StripeBackendError } from '@/lib/stripeBackend';

interface AccountRow {
  id: string;
  stripe_account_id: string;
  charges_enabled: boolean;
  payouts_enabled: boolean;
  details_submitted: boolean;
}

interface LinkRow {
  id: string;
  template_key: string;
  display_name: string;
  amount_cents: number;
  currency: string;
  url: string | null;
  stripe_payment_link_id: string | null;
  payment_method_types?: string[] | null;
  recurring_interval?: string | null;
  recurring_interval_count?: number | null;
}


interface Earnings {
  currency: string;
  available: number;
  pending: number;
  today: number;
  todayCount: number;
  last7: number;
  last30: number;
  last30Count: number;
  recent: Array<{
    id: string;
    amount: number;
    amountRefunded?: number;
    refunded?: boolean;
    currency: string;
    created: number;
    description: string | null;
    customerName: string | null;
    customerEmail: string | null;
  }>;
}

interface StripeBalance {
  currency: string;
  available: number;
  pending: number;
  instantAvailable: number;
  instantSupported: boolean;
  payoutsEnabled: boolean;
  payoutSchedule: 'daily' | 'manual' | 'weekly' | 'monthly' | null;
  instantEligible: boolean;
}

type RecentPayment = Earnings['recent'][number];

interface SubscriptionRow {
  id: string;
  status: string;
  cancelAtPeriodEnd: boolean;
  currentPeriodEnd: number | null;
  canceledAt: number | null;
  amount: number;
  currency: string;
  interval: string | null;
  productName: string | null;
  customerName: string | null;
  customerEmail: string | null;
}

interface CustomerRow {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  created: number;
  totalSpent: number;
  paymentCount: number;
  lastPayment: number | null;
}


const FN_NAME = 'barber-launch-stripe';

function formatMoney(cents: number, currency = 'usd') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

type PayOverTimeState = 'on' | 'needs_activation' | 'off';
type PayOverTime = Partial<Record<'klarna' | 'afterpay_clearpay' | 'affirm', PayOverTimeState>>;

const PAY_OVER_TIME_LABELS: Array<[keyof PayOverTime, string]> = [
  ['klarna', 'Klarna'],
  ['afterpay_clearpay', 'Afterpay'],
  ['affirm', 'Affirm'],
];

// 'dynamic' = Stripe decides from the member's payment method settings and checkout eligibility.
function paymentMethodsLabel(types?: string[] | null) {
  if (!types?.length) return 'Payment methods not recorded';
  if (types.includes('dynamic')) return 'Card + eligible pay over time (per your Stripe settings)';
  return types
    .map((t) => (t === 'card' ? 'Card' : t === 'klarna' ? 'Klarna' : t))
    .join(' + ');
}

function formatMoneyExact(cents: number, currency = 'usd') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(cents / 100);
}



// Classifies failures accurately and retries read-only calls; changes are sent exactly once.
const invoke = createStripeInvoker({
  invoke: (action, payload) =>
    supabase.functions.invoke(FN_NAME, { body: { action, ...payload } }),
});

export default function MyLinks() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [account, setAccount] = useState<AccountRow | null>(null);
  const [requirements, setRequirements] = useState<{
    disabled_reason?: string | null;
    currently_due?: string[];
    past_due?: string[];
    pending_verification?: string[];
  } | null>(null);

  const [links, setLinks] = useState<LinkRow[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  // Set only by the main status load, so an optional section can never raise a page-wide banner.
  const [loadError, setLoadError] = useState<StripeBackendError | null>(null);
  const backendUnavailable = !!loadError?.isSetupProblem;
  const [failedSections, setFailedSections] = useState<string[]>([]);
  const markSection = (name: string, failed: boolean) =>
    setFailedSections((prev) =>
      failed ? (prev.includes(name) ? prev : [...prev, name]) : prev.filter((n) => n !== name)
    );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [customOpen, setCustomOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  const [customPayOverTime, setCustomPayOverTime] = useState(true);
  const [payOverTime, setPayOverTime] = useState<PayOverTime | null>(null);
  const [customPhone, setCustomPhone] = useState(true);
  const [customInterval, setCustomInterval] = useState<
    'one_time' | 'day' | 'week' | 'month'
  >('one_time');
  const [earnings, setEarnings] = useState<Earnings | null>(null);
  const [earningsLoading, setEarningsLoading] = useState(false);
  const [refundTarget, setRefundTarget] = useState<RecentPayment | null>(null);
  const [refundAmount, setRefundAmount] = useState('');
  const [subscriptions, setSubscriptions] = useState<SubscriptionRow[] | null>(null);
  const [subsLoading, setSubsLoading] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<SubscriptionRow | null>(null);
  const [customers, setCustomers] = useState<CustomerRow[] | null>(null);
  const [customersLoading, setCustomersLoading] = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');
  const [balance, setBalance] = useState<StripeBalance | null>(null);
  const [balanceLoading, setBalanceLoading] = useState(false);
  const [instantOpen, setInstantOpen] = useState(false);
  const [instantAmount, setInstantAmount] = useState('');

  const loadBalance = async () => {
    setBalanceLoading(true);
    try {
      const data = await invoke('getBalance');
      setBalance(data as StripeBalance);
      markSection('balance', false);
    } catch (_) {
      // Optional section: reported beside the page, never as a page-wide error.
      markSection('balance', true);
    } finally {
      setBalanceLoading(false);
    }
  };

  const onInstantTransfer = async () => {
    if (!balance) return;
    const amount = Math.round(Number(instantAmount) * 100);
    if (!Number.isFinite(amount) || amount <= 0 || amount > balance.instantAvailable) {
      toast.error('Enter an amount up to your instant-available balance');
      return;
    }
    setBusy('instant');
    try {
      await invoke('createInstantPayout', { amountCents: amount });
      toast.success('Instant transfer sent to your bank or debit card');
      setInstantOpen(false);
      setInstantAmount('');
      await loadBalance();
      await loadEarnings();
    } catch (e: any) {
      if (e?.message !== 'BACKEND_UNAVAILABLE') {
        toast.error(e?.message || 'Could not start the instant transfer');
      }
    } finally {
      setBusy(null);
    }
  };



  const onRefund = async () => {
    if (!refundTarget) return;
    const remaining = refundTarget.amount - (refundTarget.amountRefunded ?? 0);
    const amount = Math.round(Number(refundAmount) * 100);
    if (!Number.isFinite(amount) || amount < 50 || amount > remaining) {
      toast.error('Enter a refund amount up to the payment total');
      return;
    }
    setBusy('refund');
    try {
      await invoke('refundCharge', {
        chargeId: refundTarget.id,
        amountCents: amount,
      });
      toast.success('Refund sent to your client');
      setRefundTarget(null);
      await loadEarnings();
    } catch (e: any) {
      if (e?.message !== 'BACKEND_UNAVAILABLE') {
        toast.error(e?.message || 'Could not process the refund');
      }
    } finally {
      setBusy(null);
    }
  };


  const loadEarnings = async () => {
    setEarningsLoading(true);
    try {
      const data = await invoke('getEarnings');
      setEarnings(data as Earnings);
      markSection('earnings', false);
    } catch (_) {
      // Optional section: reported beside the page, never as a page-wide error.
      markSection('earnings', true);
    } finally {
      setEarningsLoading(false);
    }
  };

  const loadSubscriptions = async () => {
    setSubsLoading(true);
    try {
      const data = await invoke('listSubscriptions');
      setSubscriptions((data?.subscriptions ?? []) as SubscriptionRow[]);
      markSection('subscriptions', false);
    } catch (_) {
      // Optional section: reported beside the page, never as a page-wide error.
      markSection('subscriptions', true);
    } finally {
      setSubsLoading(false);
    }
  };

  const loadCustomers = async () => {
    setCustomersLoading(true);
    try {
      const data = await invoke('listCustomers');
      setCustomers((data?.customers ?? []) as CustomerRow[]);
      markSection('clients', false);
    } catch (_) {
      // Optional section: reported beside the page, never as a page-wide error.
      markSection('clients', true);
    } finally {
      setCustomersLoading(false);
    }
  };

  const onCancelSubscription = async (immediate: boolean) => {
    if (!cancelTarget) return;
    setBusy('cancel');
    try {
      await invoke('cancelSubscription', {
        subscriptionId: cancelTarget.id,
        immediate,
      });
      toast.success(
        immediate
          ? 'Subscription canceled immediately'
          : 'Subscription will end at the end of the current period'
      );
      setCancelTarget(null);
      await loadSubscriptions();
    } catch (e: any) {
      if (e?.message !== 'BACKEND_UNAVAILABLE') {
        toast.error(e?.message || 'Could not cancel the subscription');
      }
    } finally {
      setBusy(null);
    }
  };

  const onResumeSubscription = async (sub: SubscriptionRow) => {
    setBusy(`resume-${sub.id}`);
    try {
      await invoke('resumeSubscription', { subscriptionId: sub.id });
      toast.success('Subscription resumed');
      await loadSubscriptions();
    } catch (e: any) {
      if (e?.message !== 'BACKEND_UNAVAILABLE') {
        toast.error(e?.message || 'Could not resume the subscription');
      }
    } finally {
      setBusy(null);
    }
  };

  const refresh = async () => {
    setLoading(true);
    try {
      const data = await invoke('getStatus');
      setAccount(data.account ?? null);
      setRequirements(data.requirements ?? null);

      setLinks(data.links ?? []);
      setPayOverTime(data.payOverTime ?? null);
      setLoadError(null);

      // Auto-create the preset payment links the first time the account is ready.
      if (data?.account?.charges_enabled && (data.links ?? []).length === 0) {
        try {
          const synced = await invoke('syncPaymentLinks');
          if (synced?.links) setLinks(synced.links);
        } catch (_) {
          /* silent — user can still tap the sync button */
        }
      }

      if (data?.account?.charges_enabled) {
        loadEarnings();
        loadBalance();
        loadSubscriptions();
        loadCustomers();
      }
    } catch (e: any) {
      if (e instanceof StripeBackendError) {
        setLoadError(e);
      } else {
        toast.error(e?.message || 'Could not load Stripe status');
      }
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    if (user) refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);


  const onStartOnboarding = async () => {
    setBusy('onboard');
    try {
      const data = await invoke('startOnboarding');
      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (e: any) {
      if (e?.message !== 'BACKEND_UNAVAILABLE') {
        toast.error(e?.message || 'Could not start Stripe onboarding');
      }
    } finally {
      setBusy(null);
    }
  };

  const onSyncLinks = async () => {
    setBusy('sync');
    try {
      const data = await invoke('syncPaymentLinks');
      setLinks(data.links ?? []);
      const created = Number(data.created) || 0;
      const updated = Number(data.methodUpdates?.updated) || 0;
      const failed = Number(data.methodUpdates?.failed) || 0;
      const plural = (n: number) => `${n} link${n === 1 ? '' : 's'}`;
      if (failed > 0) {
        toast.error(
          `${failed} ${failed === 1 ? 'link' : 'links'} could not be switched to pay-over-time options` +
            (updated ? ` (${plural(updated)} updated)` : '') +
            '. Tap Sync Links to try again.'
        );
      } else {
        const parts = [
          created ? `Created ${plural(created)}` : '',
          updated ? `Updated ${plural(updated)} to eligible pay-over-time options` : '',
        ].filter(Boolean);
        toast.success(parts.length ? parts.join(' · ') : 'All payment links are up to date');
      }
    } catch (e: any) {
      if (e?.message !== 'BACKEND_UNAVAILABLE') {
        toast.error(e?.message || 'Could not sync payment links');
      }
    } finally {
      setBusy(null);
    }
  };

  const onCreateCustom = async () => {
    const amount = Number(customAmount);
    if (!customName.trim()) {
      toast.error('Give your link a name');
      return;
    }
    if (!Number.isFinite(amount) || amount < 1) {
      toast.error('Enter an amount of at least $1');
      return;
    }
    setBusy('custom');
    try {
      const data = await invoke('createCustomLink', {
        name: customName.trim(),
        amountCents: Math.round(amount * 100),
        allowPayOverTime: customPayOverTime,
        allowKlarna: customPayOverTime,
        collectPhone: customPhone,
        interval: customInterval,
        intervalCount: 1,
      });
      setLinks(data.links ?? []);
      toast.success(
        customInterval === 'one_time'
          ? 'Custom payment link created'
          : 'Recurring payment link created'
      );
      setCustomOpen(false);
      setCustomName('');
      setCustomAmount('');
      setCustomPayOverTime(true);
      setCustomPhone(true);
      setCustomInterval('one_time');
    } catch (e: any) {
      if (e?.message !== 'BACKEND_UNAVAILABLE') {
        toast.error(e?.message || 'Could not create link');
      }
    } finally {
      setBusy(null);
    }
  };

  const copy = async (url: string, id: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      toast.success('Link copied');
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      toast.error('Could not copy');
    }
  };

  const ready = account?.charges_enabled;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <CreditCard className="w-7 h-7 text-primary" /> My Links
          </h1>
          <p className="text-muted-foreground text-sm md:text-base">
            See what you’ve earned, what’s still processing, and what’s ready to transfer to your bank. Your available balance can be lower than sales because of Stripe fees, refunds, disputes, or payments still processing.
          </p>
        </div>

        {backendUnavailable && (
          <Alert variant="destructive">
            <AlertTriangle className="w-4 h-4" />
            <AlertTitle>Setup required</AlertTitle>
            <AlertDescription>
              The Stripe backend isn't configured yet. An admin needs to set the
              <code className="mx-1 px-1 py-0.5 rounded bg-muted">STRIPE_SECRET_KEY</code>
              secret and deploy the edge function. Once that's done, refresh this page.
            </AlertDescription>
          </Alert>
        )}

        {loadError && !backendUnavailable && (
          <Alert variant="destructive">
            <AlertTriangle className="w-4 h-4" />
            <AlertTitle>We couldn't load your Stripe details</AlertTitle>
            <AlertDescription className="space-y-3">
              <p>
                {loadError.message}
                {loadError.isTemporary &&
                  ' Your Stripe account and payment links are not affected.'}
              </p>
              <Button size="sm" variant="outline" onClick={refresh} disabled={loading}>
                {loading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4 mr-2" />
                )}
                Try again
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {!loadError && !loading && failedSections.length > 0 && (
          <Alert>
            <AlertTriangle className="w-4 h-4" />
            <AlertTitle>Some details didn't load</AlertTitle>
            <AlertDescription className="space-y-3">
              <p>
                We couldn't load your {failedSections.join(', ')} just now. Your Stripe account
                and payment links are not affected.
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  if (failedSections.includes('balance')) loadBalance();
                  if (failedSections.includes('earnings')) loadEarnings();
                  if (failedSections.includes('subscriptions')) loadSubscriptions();
                  if (failedSections.includes('clients')) loadCustomers();
                }}
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Try again
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : loadError && !backendUnavailable && !account ? null : (
          <>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Stripe Connection</span>
                  {account ? (
                    ready ? (
                      <Badge className="bg-green-500/15 text-green-500 border-green-500/30 border">
                        Active
                      </Badge>
                    ) : (
                      <Badge className="bg-yellow-500/15 text-yellow-500 border-yellow-500/30 border">
                        Onboarding incomplete
                      </Badge>
                    )
                  ) : (
                    <Badge variant="outline">Not connected</Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {!account && (
                  <p className="text-sm text-muted-foreground">
                    Create your own Stripe account to start accepting card and eligible
                    pay-over-time payments. Funds go directly to your bank.
                  </p>
                )}

                {account && !ready && (
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">
                      You started onboarding but Stripe hasn't fully verified your account
                      yet. Continue to finish.
                    </p>
                    {(() => {
                      const due = [
                        ...(requirements?.past_due ?? []),
                        ...(requirements?.currently_due ?? []),
                      ].filter((v, i, a) => a.indexOf(v) === i);
                      const pending = requirements?.pending_verification ?? [];
                      if (due.length === 0 && pending.length === 0) return null;
                      const label = (key: string) =>
                        ({
                          'business_profile.url':
                            'A working business website or public social media profile URL (Stripe must be able to open it)',
                          'individual.verification.document': 'A photo of your government ID',
                          'external_account': 'Your bank account details',
                        } as Record<string, string>)[key] || key.replace(/[._]/g, ' ');
                      return (
                        <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-3">
                          {due.length > 0 && (
                            <>
                              <p className="text-sm font-medium text-yellow-500">
                                Stripe still needs:
                              </p>
                              <ul className="mt-1 list-disc pl-5 text-sm text-muted-foreground">
                                {due.map((r) => (
                                  <li key={r}>{label(r)}</li>
                                ))}
                              </ul>
                            </>
                          )}
                          {pending.length > 0 && (
                            <p className="mt-2 text-sm text-muted-foreground">
                              Stripe is currently reviewing:{' '}
                              {pending.map((r) => label(r)).join(', ')}
                            </p>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                )}


                {account && ready && (
                  <p className="text-sm text-muted-foreground">
                    Your Stripe account is connected and ready to accept payments.
                  </p>
                )}

                <div className="flex flex-wrap gap-2">
                  {!account && (
                    <Button
                      onClick={onStartOnboarding}
                      disabled={busy === 'onboard' || backendUnavailable}
                      className="gold-gradient text-black font-semibold"
                    >
                      {busy === 'onboard' ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      ) : (
                        <Sparkles className="w-4 h-4 mr-2" />
                      )}
                      Create Stripe Account
                    </Button>
                  )}
                  {account && !ready && (
                    <Button
                      onClick={onStartOnboarding}
                      disabled={busy === 'onboard' || backendUnavailable}
                    >
                      {busy === 'onboard' ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      ) : (
                        <ExternalLink className="w-4 h-4 mr-2" />
                      )}
                      Continue Stripe Onboarding
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    onClick={refresh}
                    disabled={loading || backendUnavailable}
                  >
                    <RefreshCw className="w-4 h-4 mr-2" /> Refresh
                  </Button>
                  {account && ready && (
                    <Button
                      variant="outline"
                      onClick={() => window.open('https://dashboard.stripe.com', '_blank')}
                    >
                      <ExternalLink className="w-4 h-4 mr-2" /> Open Stripe Dashboard
                    </Button>
                  )}

                </div>
              </CardContent>
            </Card>

            {ready && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-primary" /> Earnings
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={loadEarnings}
                      disabled={earningsLoading}
                    >
                      {earningsLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <RefreshCw className="w-4 h-4" />
                      )}
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  {!earnings ? (
                    <p className="text-sm text-muted-foreground">
                      {earningsLoading ? 'Loading your numbers…' : 'No earnings data yet.'}
                    </p>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {[
                          {
                            label: 'Today',
                            value: earnings.today,
                            sub: `${earnings.todayCount} payment${earnings.todayCount === 1 ? '' : 's'}`,
                            highlight: true,
                          },
                          { label: 'Last 7 days', value: earnings.last7, sub: '' },
                          {
                            label: 'Last 30 days',
                            value: earnings.last30,
                            sub: `${earnings.last30Count} payment${earnings.last30Count === 1 ? '' : 's'}`,
                          },
                          {
                            label: 'Available balance',
                            value: earnings.available,
                            sub:
                              earnings.pending > 0
                                ? `${formatMoneyExact(earnings.pending, earnings.currency)} pending`
                                : 'Ready to pay out',
                          },
                        ].map((s) => (
                          <div
                            key={s.label}
                            className={`p-3 rounded-lg border bg-card/40 ${
                              s.highlight ? 'border-primary/40' : 'border-border'
                            }`}
                          >
                            <div className="text-xs text-muted-foreground">{s.label}</div>
                            <div
                              className={`text-xl md:text-2xl font-bold mt-1 ${
                                s.highlight ? 'text-primary' : ''
                              }`}
                            >
                              {formatMoneyExact(s.value, earnings.currency)}
                            </div>
                            {s.sub && (
                              <div className="text-[11px] text-muted-foreground mt-1">
                                {s.sub}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>



                      <p className="text-xs text-muted-foreground">
                        Totals are gross payments before Stripe fees. Payouts land in your
                        bank on Stripe's schedule.
                      </p>
                    </>
                  )}
                </CardContent>
              </Card>
            )}

            {ready && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-primary" /> Stripe Balance
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={loadBalance}
                      disabled={balanceLoading}
                    >
                      {balanceLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <RefreshCw className="w-4 h-4" />
                      )}
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {!balance ? (
                    <p className="text-sm text-muted-foreground">
                      {balanceLoading ? 'Checking your Stripe balance…' : 'No balance data yet.'}
                    </p>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 rounded-lg border border-primary/40 bg-card/40">
                          <div className="text-xs text-muted-foreground">Available to transfer</div>
                          <div className="text-xl md:text-2xl font-bold mt-1 text-primary">
                            {formatMoneyExact(balance.available, balance.currency)}
                          </div>
                        </div>
                        <div className="p-3 rounded-lg border border-border bg-card/40">
                          <div className="text-xs text-muted-foreground">Pending</div>
                          <div className="text-xl md:text-2xl font-bold mt-1">
                            {formatMoneyExact(balance.pending, balance.currency)}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1 text-sm text-muted-foreground">
                        <p>
                          Payout schedule:{' '}
                          <span className="font-medium text-foreground capitalize">
                            {balance.payoutSchedule ?? 'Unavailable'}
                          </span>
                          .
                        </p>
                        {balance.payoutSchedule === 'daily' && (
                          <p>Available funds automatically go to your bank each day.</p>
                        )}
                        {balance.payoutSchedule === 'manual' && (
                          <p>
                            Funds stay in Stripe until you initiate a payout or change your
                            schedule in Stripe.
                          </p>
                        )}
                      </div>

                      <div className="space-y-1 text-xs text-muted-foreground">
                        <p className="font-medium text-foreground">Why is this lower than my sales?</p>
                        <p>
                          Stripe processing fees, refunds or disputes, and payments that are still
                          pending can make this amount lower.
                        </p>
                      </div>

                      {balance.instantEligible ? (
                        <div className="space-y-2">
                          <Button
                            className="gold-gradient text-black font-semibold"
                            onClick={() => {
                              setInstantAmount(
                                (balance.instantAvailable / 100).toFixed(2),
                              );
                              setInstantOpen(true);
                            }}
                          >
                            <Zap className="w-4 h-4 mr-2" /> Instant Transfer
                          </Button>
                          <p className="text-xs text-muted-foreground">
                            Up to {formatMoneyExact(balance.instantAvailable, balance.currency)}{' '}
                            can be sent instantly.
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          Instant transfers aren't available on your account right now. Stripe and
                          your bank or debit card decide whether instant transfers can be used.
                        </p>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            )}

            <Dialog open={instantOpen} onOpenChange={(o) => !o && setInstantOpen(false)}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Instant Transfer</DialogTitle>
                  <DialogDescription>
                    {balance
                      ? `Send up to ${formatMoneyExact(balance.instantAvailable, balance.currency)} to your bank or debit card right away. Stripe may charge a fee for instant transfers.`
                      : ''}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-2">
                  <Label htmlFor="instant-amount">Amount (USD)</Label>
                  <Input
                    id="instant-amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={instantAmount}
                    onChange={(e) => setInstantAmount(e.target.value)}
                  />
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setInstantOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={onInstantTransfer} disabled={busy === 'instant'}>
                    {busy === 'instant' && (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    )}
                    Send transfer
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>



            <Tabs defaultValue="links" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="links">Links</TabsTrigger>
                <TabsTrigger value="transactions">Payments</TabsTrigger>
                <TabsTrigger value="customers">Customers</TabsTrigger>
                <TabsTrigger value="subscriptions">Plans</TabsTrigger>
              </TabsList>

              <TabsContent value="subscriptions" className="mt-4">
            {ready && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-2">
                      <RotateCcw className="w-5 h-5 text-primary" /> Subscriptions
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={loadSubscriptions}
                      disabled={subsLoading}
                    >
                      {subsLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <RefreshCw className="w-4 h-4" />
                      )}
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {!subscriptions || subscriptions.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      {subsLoading
                        ? 'Loading subscriptions…'
                        : 'No recurring plans yet. Any subscription a client starts through your Stripe account shows up here so you can cancel it.'}
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {subscriptions.map((s) => {
                        const active = s.status === 'active' || s.status === 'trialing';
                        return (
                          <div
                            key={s.id}
                            className="flex flex-col md:flex-row md:items-center justify-between gap-2 p-3 rounded-lg border border-border bg-card/40"
                          >
                            <div className="min-w-0">
                              <div className="font-medium truncate">
                                {s.customerName || s.customerEmail || 'Client'}
                              </div>
                              <div className="text-xs text-muted-foreground truncate">
                                {s.productName ? `${s.productName} · ` : ''}
                                {formatMoneyExact(s.amount, s.currency)}
                                {s.interval ? ` / ${s.interval}` : ''}
                                {s.currentPeriodEnd
                                  ? ` · ${s.cancelAtPeriodEnd ? 'ends' : 'renews'} ${new Date(
                                      s.currentPeriodEnd * 1000
                                    ).toLocaleDateString('en-US', {
                                      month: 'short',
                                      day: 'numeric',
                                    })}`
                                  : ''}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <Badge
                                variant="outline"
                                className={
                                  s.status === 'canceled'
                                    ? 'text-muted-foreground'
                                    : s.cancelAtPeriodEnd
                                      ? 'text-yellow-500 border-yellow-500/40'
                                      : active
                                        ? 'text-green-500 border-green-500/40'
                                        : ''
                                }
                              >
                                {s.status === 'canceled'
                                  ? 'Canceled'
                                  : s.cancelAtPeriodEnd
                                    ? 'Ending'
                                    : s.status}
                              </Badge>
                              {s.status !== 'canceled' &&
                                (s.cancelAtPeriodEnd ? (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => onResumeSubscription(s)}
                                    disabled={busy === `resume-${s.id}`}
                                  >
                                    {busy === `resume-${s.id}` && (
                                      <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                                    )}
                                    Resume
                                  </Button>
                                ) : (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setCancelTarget(s)}
                                  >
                                    <XCircle className="w-3.5 h-3.5 mr-1" /> Cancel
                                  </Button>
                                ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
              </TabsContent>

              <TabsContent value="customers" className="mt-4">
            {ready && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-primary" /> Customers
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={loadCustomers}
                      disabled={customersLoading}
                    >
                      {customersLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <RefreshCw className="w-4 h-4" />
                      )}
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {!customers || customers.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      {customersLoading
                        ? 'Loading customers…'
                        : 'No customers yet. Everyone who pays through your links will be listed here.'}
                    </p>
                  ) : (
                    <>
                      <Input
                        placeholder="Search by name, email, or phone"
                        value={customerSearch}
                        onChange={(e) => setCustomerSearch(e.target.value)}
                      />
                      <div className="space-y-2">
                        {customers
                          .filter((c) => {
                            const q = customerSearch.trim().toLowerCase();
                            if (!q) return true;
                            return [c.name, c.email, c.phone]
                              .filter(Boolean)
                              .some((v) => String(v).toLowerCase().includes(q));
                          })
                          .slice(0, 50)
                          .map((c) => (
                            <div
                              key={c.id}
                              className="flex items-center justify-between gap-3 p-3 rounded-lg border border-border bg-card/40"
                            >
                              <div className="min-w-0">
                                <div className="font-medium truncate">
                                  {c.name || c.email || 'Client'}
                                </div>
                                <div className="text-xs text-muted-foreground truncate">
                                  {[c.email, c.phone].filter(Boolean).join(' · ') ||
                                    'No contact info'}
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <div className="font-semibold">
                                  {formatMoneyExact(c.totalSpent)}
                                </div>
                                <div className="text-[11px] text-muted-foreground">
                                  {c.paymentCount} payment{c.paymentCount === 1 ? '' : 's'}
                                  {c.lastPayment
                                    ? ` · ${new Date(c.lastPayment * 1000).toLocaleDateString(
                                        'en-US',
                                        { month: 'short', day: 'numeric' }
                                      )}`
                                    : ''}
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Lifetime totals are based on your most recent 100 payments.
                      </p>
                    </>
                  )}
                </CardContent>
              </Card>
            )}
              </TabsContent>

              <TabsContent value="links" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex flex-wrap items-center justify-between gap-2">
                  <span>Payment Links</span>
                  {ready && (
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setCustomOpen(true)}
                        disabled={backendUnavailable}
                      >
                        <Plus className="w-4 h-4 mr-2" /> Custom Link
                      </Button>
                      <Button
                        size="sm"
                        onClick={onSyncLinks}
                        disabled={busy === 'sync' || backendUnavailable}
                      >
                        {busy === 'sync' ? (
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        ) : (
                          <Sparkles className="w-4 h-4 mr-2" />
                        )}
                        {links.length ? 'Sync Links' : 'Create Links'}
                      </Button>
                    </div>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {!ready ? (
                  <p className="text-sm text-muted-foreground">
                    Finish connecting Stripe to generate your payment links.
                  </p>
                ) : links.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Click <span className="font-medium">Create Links</span> to generate
                    your 6 preset payment links.
                  </p>
                ) : (
                  <div className="space-y-2">
                    <div className="rounded-lg border border-border bg-card/40 p-3 text-xs text-muted-foreground space-y-1">
                      <p>
                        One-time links offer card plus the pay-over-time options (Klarna,
                        Afterpay, Affirm) that Stripe approves for your account and the
                        purchase qualifies for. Some may need to be turned on or approved
                        in your Stripe payment method settings first.
                      </p>
                      {payOverTime && (
                        <p>
                          Your Stripe settings:{' '}
                          {PAY_OVER_TIME_LABELS.map(([key, label], i) => (
                            <span key={key}>
                              {i > 0 && ' · '}
                              {label}{' '}
                              <span
                                className={
                                  payOverTime[key] === 'on' ? 'text-primary font-medium' : ''
                                }
                              >
                                {payOverTime[key] === 'on'
                                  ? 'on'
                                  : payOverTime[key] === 'needs_activation'
                                    ? 'needs activation'
                                    : 'off'}
                              </span>
                            </span>
                          ))}
                        </p>
                      )}
                    </div>
                    {links.map((l) => (
                      <div
                        key={l.id}
                        className="flex flex-col md:flex-row md:items-center justify-between gap-2 p-3 rounded-lg border border-border bg-card/40"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="font-medium flex items-center gap-2 flex-wrap">
                            {l.display_name}
                            {l.recurring_interval && (
                              <Badge variant="secondary" className="text-[10px]">
                                {l.recurring_interval === 'month'
                                  ? 'Monthly'
                                  : l.recurring_interval === 'week'
                                    ? 'Weekly'
                                    : l.recurring_interval === 'day'
                                      ? 'Daily'
                                      : 'Recurring'}
                              </Badge>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {formatMoney(l.amount_cents, l.currency)}
                            {l.recurring_interval
                              ? `/${l.recurring_interval === 'month' ? 'mo' : l.recurring_interval === 'week' ? 'wk' : 'day'}`
                              : ''}{' '}
                            ·{' '}
                            {paymentMethodsLabel(l.payment_method_types)}
                          </div>

                          {l.url && (
                            <div className="text-xs text-muted-foreground truncate mt-1">
                              {l.url}
                            </div>
                          )}
                        </div>
                        {l.url && (
                          <div className="flex gap-2 shrink-0">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => copy(l.url!, l.id)}
                            >
                              {copiedId === l.id ? (
                                <Check className="w-4 h-4" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => window.open(l.url!, '_blank')}
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
              </TabsContent>

              <TabsContent value="transactions" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-2">
                        <Receipt className="w-5 h-5 text-primary" /> Transactions
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={loadEarnings}
                        disabled={earningsLoading}
                      >
                        {earningsLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <RefreshCw className="w-4 h-4" />
                        )}
                      </Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {!ready ? (
                      <p className="text-sm text-muted-foreground">
                        Finish connecting Stripe to see your payments.
                      </p>
                    ) : !earnings || earnings.recent.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        {earningsLoading
                          ? 'Loading your payments…'
                          : 'No payments yet — share your links to get your first one.'}
                      </p>
                    ) : (
                      <>
                        <div className="space-y-2">
                          {earnings.recent.map((p) => {
                            const remaining = p.amount - (p.amountRefunded ?? 0);
                            const fullyRefunded = remaining <= 0;
                            return (
                              <div
                                key={p.id}
                                className="flex items-center justify-between gap-3 p-3 rounded-lg border border-border bg-card/40"
                              >
                                <div className="min-w-0">
                                  <div className="font-medium truncate">
                                    {p.customerName || p.customerEmail || 'Client payment'}
                                  </div>
                                  <div className="text-xs text-muted-foreground truncate">
                                    {p.description ? `${p.description} · ` : ''}
                                    {new Date(p.created * 1000).toLocaleString('en-US', {
                                      month: 'short',
                                      day: 'numeric',
                                      hour: 'numeric',
                                      minute: '2-digit',
                                    })}
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <div className="text-right">
                                    <div
                                      className={`font-semibold ${fullyRefunded ? 'line-through text-muted-foreground' : ''}`}
                                    >
                                      {formatMoneyExact(p.amount, p.currency)}
                                    </div>
                                    {(p.amountRefunded ?? 0) > 0 && (
                                      <div className="text-[11px] text-muted-foreground">
                                        {fullyRefunded
                                          ? 'Refunded'
                                          : `${formatMoneyExact(p.amountRefunded, p.currency)} refunded`}
                                      </div>
                                    )}
                                  </div>
                                  {!fullyRefunded && (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => {
                                        setRefundTarget(p);
                                        setRefundAmount((remaining / 100).toFixed(2));
                                      }}
                                    >
                                      <Undo2 className="w-3.5 h-3.5 mr-1" />
                                      Refund
                                    </Button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Showing your most recent payments from the last 30 days. Amounts
                          are gross, before Stripe fees.
                        </p>
                      </>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </>
        )}

        <Dialog open={customOpen} onOpenChange={setCustomOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create a custom payment link</DialogTitle>
              <DialogDescription>
                Name it whatever you want and set your own price. It goes straight to
                your Stripe account.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="custom-name">Link name</Label>
                <Input
                  id="custom-name"
                  placeholder="e.g. Custom Install — Consultation"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  maxLength={120}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="custom-amount">Price (USD)</Label>
                <Input
                  id="custom-amount"
                  type="number"
                  min={1}
                  step="1"
                  placeholder="450"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Billing frequency</Label>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    { v: 'one_time', label: 'One time' },
                    { v: 'monthly', label: 'Monthly' },
                    { v: 'week', label: 'Weekly' },
                    { v: 'day', label: 'Daily' },
                  ] as const).map((o) => {
                    const value = o.v === 'monthly' ? 'month' : o.v;
                    const active = customInterval === value;
                    return (
                      <Button
                        key={value}
                        type="button"
                        size="sm"
                        variant={active ? 'default' : 'outline'}
                        className={active ? 'gold-gradient text-black font-semibold' : ''}
                        onClick={() => setCustomInterval(value as any)}
                      >
                        {o.label}
                      </Button>
                    );
                  })}
                </div>
                {customInterval !== 'one_time' && (
                  <p className="text-xs text-muted-foreground">
                    The client is charged automatically every{' '}
                    {customInterval === 'month'
                      ? 'month'
                      : customInterval === 'week'
                        ? 'week'
                        : 'day'}{' '}
                    until they cancel. Recurring plans are card only (pay-over-time
                    options aren't offered for subscriptions).
                  </p>
                )}
              </div>
              {customInterval === 'one_time' && (
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="custom-pay-over-time"
                      checked={customPayOverTime}
                      onCheckedChange={(v) => setCustomPayOverTime(!!v)}
                    />
                    <Label htmlFor="custom-pay-over-time" className="font-normal">
                      Allow eligible pay-over-time methods (Klarna, Afterpay, Affirm)
                    </Label>
                  </div>
                  <p className="text-xs text-muted-foreground pl-6">
                    Only the options turned on in your Stripe account that the purchase
                    qualifies for will show. Unchecked = card only.
                  </p>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Checkbox
                  id="custom-phone"
                  checked={customPhone}
                  onCheckedChange={(v) => setCustomPhone(!!v)}
                />
                <Label htmlFor="custom-phone" className="font-normal">
                  Collect client phone number
                </Label>
              </div>
              <p className="text-xs text-muted-foreground">
                Every link collects the client's first name, last name, billing
                address and (when enabled) phone number at checkout.
              </p>

            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCustomOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={onCreateCustom}
                disabled={busy === 'custom'}
                className="gold-gradient text-black font-semibold"
              >
                {busy === 'custom' && (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                )}
                Create Link
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog
          open={!!refundTarget}
          onOpenChange={(o) => !o && setRefundTarget(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Refund payment</DialogTitle>
              <DialogDescription>
                {refundTarget && (
                  <>
                    Refunding{' '}
                    {refundTarget.customerName ||
                      refundTarget.customerEmail ||
                      'this client'}
                    . The money goes back to their card in 5–10 business days.
                  </>
                )}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2 py-2">
              <Label htmlFor="refund-amount">Refund amount (USD)</Label>
              <Input
                id="refund-amount"
                type="number"
                min="0.5"
                step="0.01"
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Leave the full amount for a full refund, or lower it for a partial
                refund.
              </p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setRefundTarget(null)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={onRefund}
                disabled={busy === 'refund'}
              >
                {busy === 'refund' && (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                )}
                Refund
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog
          open={!!cancelTarget}
          onOpenChange={(o) => !o && setCancelTarget(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Cancel subscription</DialogTitle>
              <DialogDescription>
                {cancelTarget && (
                  <>
                    Canceling the plan for{' '}
                    {cancelTarget.customerName ||
                      cancelTarget.customerEmail ||
                      'this client'}
                    . You can end it now, or let them keep access until the current
                    period is over.
                  </>
                )}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={() => setCancelTarget(null)}>
                Keep it
              </Button>
              <Button
                variant="outline"
                onClick={() => onCancelSubscription(false)}
                disabled={busy === 'cancel'}
              >
                {busy === 'cancel' && (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                )}
                End at period end
              </Button>
              <Button
                variant="destructive"
                onClick={() => onCancelSubscription(true)}
                disabled={busy === 'cancel'}
              >
                Cancel now
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

    </DashboardLayout>
  );
}
