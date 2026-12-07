import { relayCall } from '../barberLaunchGhlRelay.ts';
import { KIT_ENROLLMENT_OFFERS, KIT_LOCATION, type GhlKitEvidence } from './logic.ts';

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => v && typeof v === 'object' && !Array.isArray(v) ? v as Obj : {};
const str = (v: unknown): string => typeof v === 'string' ? v.trim() : '';
const integer = (v: unknown): number => typeof v === 'number' && Number.isSafeInteger(v) ? v : NaN;
const minor = (v: unknown): number => typeof v === 'number' && Number.isFinite(v) && Number.isSafeInteger(v * 100) ? v * 100 : NaN;

/** Map only GHL's fresh order and transaction response. chargeSnapshot and all
 * other Stripe-shaped fields are intentionally ignored. The purchase-time
 * contactSnapshot is the authorized address source and is never corrected. */
export function evidenceFromGhl(raw: unknown, orderId: string, readAt = new Date().toISOString()): GhlKitEvidence {
  const root = obj(raw), order = obj(root.order), source = obj(order.source);
  const contact = obj(order.contactSnapshot), items = Array.isArray(order.items) ? order.items : [];
  const item = obj(items.length === 1 ? items[0] : null), product = obj(item.product), price = obj(item.price);
  const productId = str(product._id);
  const offer = KIT_ENROLLMENT_OFFERS[productId as keyof typeof KIT_ENROLLMENT_OFFERS];
  const transactionRoot = obj(root.transactions);
  const transactions = Array.isArray(root.transactions) ? root.transactions : Array.isArray(transactionRoot.data) ? transactionRoot.data : [];
  const matching = transactions.filter(value => str(obj(value).entityId) === orderId);
  const transaction = obj(matching.length === 1 ? matching[0] : null);
  const firstName = str(contact.firstName), lastName = str(contact.lastName);
  return {
    provider: 'ghl_payment_link', readAt,
    order: { id: str(order._id), locationId: str(order.altId), description: offer?.description ?? str(item.name),
      createdAt: str(order.createdAt), paidAt: str(transaction.createdAt) },
    payment: { id: str(transaction._id), orderId: str(transaction.entityId), locationId: str(transaction.altId),
      contactId: str(transaction.contactId), live: order.liveMode === true && transaction.liveMode === true,
      status: str(transaction.status), currency: str(transaction.currency).toLowerCase(),
      receivedMinor: minor(transaction.amount), refundedMinor: minor(transaction.amountRefunded) },
    shipping: { name: [firstName, lastName].filter(Boolean).join(' '), address1: str(contact.address1),
      city: str(contact.city), state: str(contact.state), postal_code: str(contact.postalCode), country: str(contact.country) },
    contact: { email: str(contact.email), phone: str(contact.phone) },
    ghl: {
      orderAltType: str(order.altType), transactionAltType: str(transaction.altType),
      orderStatus: str(order.status), paymentStatus: str(order.paymentStatus),
      sourceType: str(source.type), sourceSubType: str(source.subType), sourceId: str(source.id), productId,
      quantity: integer(item.qty), itemAmountMinor: minor(price.amount), itemCurrency: str(price.currency).toLowerCase(),
      priceType: str(price.type), orderAmountMinor: minor(order.amount), orderCurrency: str(order.currency).toLowerCase(),
      contactLocationId: str(contact.locationId), snapshotContactId: str(contact.id), orderContactId: str(order.contactId),
      transactionEntityType: str(transaction.entityType),
      transactionEntitySourceId: str(transaction.entitySourceId),
      transactionsTotal: Array.isArray(root.transactions) ? transactions.length : integer(transactionRoot.totalCount),
      transactionsReturned: transactions.length, matchingTransactions: matching.length,
    },
  };
}

type ReadKitOrder = (action: string, payload: Record<string, unknown>) => Promise<Awaited<ReturnType<typeof relayCall>>>;
export async function readGhlEvidence(orderId: string, read: ReadKitOrder = relayCall): Promise<GhlKitEvidence> {
  if (!/^[a-f0-9]{24}$/i.test(orderId)) throw new Error('invalid_ghl_order_id');
  const response = await read('read_kit_order', { orderId });
  if (!response.ok) throw new Error('ghl_order_read_unavailable');
  return evidenceFromGhl(response.data, orderId);
}

/** The only historical orders Chris authorized for explicit admin recovery. */
export const GHL_RECOVERY_ORDER_IDS = [
  '6b121c05a4746f35762e95c3',
  '6b15ed5ae29e3a6825c14528',
  '6b15f6a3f68a8b1b43b6eae8',
] as const;
export function ghlRecoveryAllowed(orderId: string): boolean {
  return (GHL_RECOVERY_ORDER_IDS as readonly string[]).includes(orderId);
}

export const GHL_SHIPPING_ADDRESS_SOURCE = 'GHL order contactSnapshot captured at purchase';
export { KIT_LOCATION };
