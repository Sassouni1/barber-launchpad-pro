import { expect, test } from 'bun:test';
import {
  StripeBackendError,
  classifyStripeInvokeError,
  createStripeInvoker,
} from '../src/lib/stripeBackend';

// Shapes produced by supabase.functions.invoke.
const fetchFailure = () =>
  Object.assign(new Error('Failed to send a request to the Edge Function'), {
    name: 'FunctionsFetchError',
    context: new TypeError('Failed to fetch'),
  });
const httpFailure = (status: number, body: unknown) =>
  Object.assign(new Error('Edge Function returned a non-2xx status code'), {
    name: 'FunctionsHttpError',
    context: new Response(typeof body === 'string' ? body : JSON.stringify(body), { status }),
  });

function scripted(results: Array<{ data: any; error: unknown }>) {
  const calls: string[] = [];
  const invoke = createStripeInvoker({
    invoke: async (action) => {
      calls.push(action);
      return results[Math.min(calls.length - 1, results.length - 1)];
    },
    sleep: async () => {},
  });
  return { invoke, calls };
}

const caught = async (promise: Promise<unknown>) => {
  try {
    await promise;
  } catch (e) {
    return e as StripeBackendError;
  }
  throw new Error('expected the call to fail');
};

test('a dropped connection is a connection problem, never a setup problem', async () => {
  const error = await classifyStripeInvokeError(fetchFailure(), 'getStatus');
  expect(error.kind).toBe('network');
  expect(error.isSetupProblem).toBe(false);
  expect(error.isTemporary).toBe(true);
  expect(error.message).not.toMatch(/configured|deploy|secret/i);
});

test('a read recovers from a transient connection failure', async () => {
  const { invoke, calls } = scripted([
    { data: null, error: fetchFailure() },
    { data: { account: { charges_enabled: true } }, error: null },
  ]);
  const data = await invoke('getStatus');
  expect(data.account.charges_enabled).toBe(true);
  expect(calls).toEqual(['getStatus', 'getStatus']);
});

test('a read that keeps failing stops after two retries with a retryable error', async () => {
  const { invoke, calls } = scripted([{ data: null, error: fetchFailure() }]);
  const error = await caught(invoke('getBalance'));
  expect(calls.length).toBe(3);
  expect(error.kind).toBe('network');
  expect(error.outcomeUnknown).toBe(false);
});

test('money and subscription changes are never replayed', async () => {
  for (const action of [
    'createInstantPayout',
    'refundCharge',
    'cancelSubscription',
    'resumeSubscription',
    'createCustomLink',
    'syncPaymentLinks',
    'startOnboarding',
  ]) {
    const { invoke, calls } = scripted([{ data: null, error: fetchFailure() }]);
    const error = await caught(invoke(action));
    expect(calls).toEqual([action]);
    expect(error.kind).toBe('network');
    expect(error.outcomeUnknown).toBe(true);
    expect(error.message).toMatch(/couldn't confirm/i);
    expect(error.isSetupProblem).toBe(false);
  }
});

test('a missing server key stays a distinct setup problem and is not retried', async () => {
  const { invoke, calls } = scripted([
    {
      data: null,
      error: httpFailure(500, { error: 'STRIPE_SECRET_KEY is not configured on the server.' }),
    },
  ]);
  const error = await caught(invoke('getStatus'));
  expect(error.kind).toBe('config');
  expect(error.isSetupProblem).toBe(true);
  expect(calls.length).toBe(1);
});

test('only the gateway-confirmed missing function counts as not deployed', async () => {
  const confirmed = await classifyStripeInvokeError(
    httpFailure(404, { code: 'NOT_FOUND', message: 'Requested function was not found' }),
    'getStatus',
  );
  expect(confirmed.kind).toBe('not_deployed');
  expect(confirmed.isSetupProblem).toBe(true);

  const unconfirmed = await classifyStripeInvokeError(httpFailure(404, '<html>not found</html>'), 'getStatus');
  expect(unconfirmed.kind).toBe('unavailable');
  expect(unconfirmed.isSetupProblem).toBe(false);
});

test('gateway outages are temporary and retried for reads only', async () => {
  const read = scripted([
    { data: null, error: httpFailure(503, '') },
    { data: { ok: true }, error: null },
  ]);
  expect(await read.invoke('getEarnings')).toEqual({ ok: true });
  expect(read.calls.length).toBe(2);

  const change = scripted([{ data: null, error: httpFailure(503, '') }]);
  const error = await caught(change.invoke('refundCharge'));
  expect(change.calls.length).toBe(1);
  expect(error.outcomeUnknown).toBe(true);
});

test("the server's own message is shown instead of a generic one", async () => {
  const { invoke, calls } = scripted([
    { data: null, error: httpFailure(400, { error: 'This payment is already fully refunded.' }) },
  ]);
  const error = await caught(invoke('refundCharge'));
  expect(error.kind).toBe('server');
  expect(error.message).toBe('This payment is already fully refunded.');
  expect(error.outcomeUnknown).toBe(false);
  expect(calls.length).toBe(1);

  const stripeDown = await classifyStripeInvokeError(
    httpFailure(500, { error: 'Stripe request failed' }),
    'getStatus',
  );
  expect(stripeDown.kind).toBe('server');
  expect(stripeDown.message).toBe('Stripe request failed');
});

test('a rejected sign-in is reported as sign-in, not setup', async () => {
  const error = await classifyStripeInvokeError(httpFailure(401, { error: 'Unauthorized' }), 'getStatus');
  expect(error.kind).toBe('auth');
  expect(error.isSetupProblem).toBe(false);
  expect(error.message).toMatch(/sign in again/i);
});

test('an error returned in a successful answer is surfaced', async () => {
  const { invoke } = scripted([{ data: { error: 'No connected Stripe account.' }, error: null }]);
  const error = await caught(invoke('getBalance'));
  expect(error.message).toBe('No connected Stripe account.');
});
