/**
 * Shared caller for the member Stripe function (My Links and the lesson sign-up card).
 *
 * A failed call is classified from evidence, never from the generic
 * "Failed to send a request" text: only the server's own missing-key answer or the
 * gateway's "function was not found" answer count as a setup problem. A dropped
 * connection is reported as a connection problem and may be retried.
 *
 * Only read actions are retried automatically. Anything that can move money or change
 * a subscription is sent exactly once; if its answer is lost, the caller is told the
 * outcome is unknown instead of the request being replayed.
 */

export type StripeBackendErrorKind =
  | 'config' // the server answered that its Stripe key is missing
  | 'not_deployed' // the gateway confirmed the function does not exist
  | 'network' // the request or its answer never arrived
  | 'unavailable' // the gateway answered with a temporary failure
  | 'auth' // the sign-in was rejected
  | 'server'; // the function answered with its own error message

export class StripeBackendError extends Error {
  readonly kind: StripeBackendErrorKind;
  readonly status: number | null;
  readonly action: string;
  /** True when a change was sent and we cannot tell whether the server applied it. */
  readonly outcomeUnknown: boolean;

  constructor(
    kind: StripeBackendErrorKind,
    message: string,
    options: { status?: number | null; action: string; outcomeUnknown?: boolean },
  ) {
    super(message);
    this.name = 'StripeBackendError';
    this.kind = kind;
    this.status = options.status ?? null;
    this.action = options.action;
    this.outcomeUnknown = options.outcomeUnknown ?? false;
  }

  /** A setup problem only an admin can fix; retrying will not help. */
  get isSetupProblem() {
    return this.kind === 'config' || this.kind === 'not_deployed';
  }

  /** A temporary problem where trying again is the right next step. */
  get isTemporary() {
    return this.kind === 'network' || this.kind === 'unavailable';
  }
}

/** Actions that only read. Nothing else is ever retried automatically. */
export const SAFE_READ_ACTIONS: ReadonlySet<string> = new Set([
  'getStatus',
  'getBalance',
  'getEarnings',
  'listSubscriptions',
  'listCustomers',
]);

export const isSafeReadAction = (action: string) => SAFE_READ_ACTIONS.has(action);

const TEMPORARY_STATUSES = new Set([404, 408, 429, 502, 503, 504, 546]);

const MESSAGES = {
  networkRead: "We couldn't reach the server. Check your connection and try again.",
  unavailableRead: 'The server is temporarily unavailable. Please try again in a moment.',
  unknownOutcome:
    "We couldn't confirm that this went through. Check your connection, refresh this page and check the result before trying again.",
  auth: 'Your sign-in has expired. Please sign in again.',
  config: 'STRIPE_SECRET_KEY is not configured on the server.',
  notDeployed: 'The Stripe function is not deployed.',
};

async function readResponseBody(context: any): Promise<{ json: any; text: string }> {
  if (!context || typeof context.status !== 'number') return { json: null, text: '' };
  try {
    const source = typeof context.clone === 'function' ? context.clone() : context;
    const text: string = typeof source.text === 'function' ? await source.text() : '';
    try {
      return { json: text ? JSON.parse(text) : null, text };
    } catch {
      return { json: null, text };
    }
  } catch {
    return { json: null, text: '' };
  }
}

/** Turns whatever supabase.functions.invoke reported into an accurate, typed error. */
export async function classifyStripeInvokeError(
  error: unknown,
  action: string,
): Promise<StripeBackendError> {
  const read = isSafeReadAction(action);
  const context = (error as any)?.context;
  const status: number | null = typeof context?.status === 'number' ? context.status : null;

  // No HTTP answer at all: the request or its response was lost in transit.
  if (status === null) {
    return new StripeBackendError(
      'network',
      read ? MESSAGES.networkRead : MESSAGES.unknownOutcome,
      { action, outcomeUnknown: !read },
    );
  }

  const { json } = await readResponseBody(context);
  const serverMessage: string | undefined =
    typeof json?.error === 'string' ? json.error : undefined;

  if (serverMessage && /STRIPE_SECRET_KEY is not configured/i.test(serverMessage)) {
    return new StripeBackendError('config', MESSAGES.config, { status, action });
  }
  // The function itself never answers 404; only the gateway does, with this exact code.
  if (status === 404 && json?.code === 'NOT_FOUND') {
    return new StripeBackendError('not_deployed', MESSAGES.notDeployed, { status, action });
  }
  if (status === 401) {
    return new StripeBackendError('auth', MESSAGES.auth, { status, action });
  }
  // The function's own answer always carries a message; show it instead of a generic one.
  if (serverMessage) {
    return new StripeBackendError('server', serverMessage, { status, action });
  }
  if (TEMPORARY_STATUSES.has(status) || (error as any)?.name === 'FunctionsRelayError') {
    return new StripeBackendError(
      'unavailable',
      read ? MESSAGES.unavailableRead : MESSAGES.unknownOutcome,
      { status, action, outcomeUnknown: !read },
    );
  }
  return new StripeBackendError('server', `The server returned an error (${status}).`, {
    status,
    action,
  });
}

export interface StripeInvokeResult {
  data: any;
  error: unknown;
}

export interface StripeInvokerOptions {
  invoke: (action: string, payload: Record<string, unknown>) => Promise<StripeInvokeResult>;
  /** Waits between retries of a read. Defaults to two retries. */
  retryDelaysMs?: number[];
  sleep?: (ms: number) => Promise<void>;
}

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function createStripeInvoker(options: StripeInvokerOptions) {
  const delays = options.retryDelaysMs ?? [500, 1500];
  const sleep = options.sleep ?? defaultSleep;

  return async function invokeStripe(
    action: string,
    payload: Record<string, unknown> = {},
  ): Promise<any> {
    // Changes are sent once. Only reads get further attempts.
    const attempts = isSafeReadAction(action) ? delays.length + 1 : 1;
    let lastError: StripeBackendError | null = null;

    for (let attempt = 0; attempt < attempts; attempt += 1) {
      let result: StripeInvokeResult;
      try {
        result = await options.invoke(action, payload);
      } catch (thrown) {
        result = { data: null, error: thrown ?? new Error('Request failed') };
      }

      if (!result.error) {
        if (result.data?.error) {
          throw new StripeBackendError('server', String(result.data.error), {
            status: 200,
            action,
          });
        }
        return result.data;
      }

      lastError = await classifyStripeInvokeError(result.error, action);
      if (!lastError.isTemporary || attempt === attempts - 1) break;
      await sleep(delays[attempt]);
    }

    throw lastError!;
  };
}
