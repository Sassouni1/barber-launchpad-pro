import type { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { isGhlKitEvidence, kitOrderRow, kitPaymentReference, KIT_LOCATION, type AnyKitEvidence } from './logic.ts';

// Server-only storage primitives and permanent delivery reservations.
export function kitStorage(db: SupabaseClient) {
  return {
    async ensureRow(row: ReturnType<typeof kitOrderRow>): Promise<string> {
      // Ignore-on-conflict preserves legacy records instead of overwriting them.
      const { error } = await db.from('orders').upsert(row, { onConflict: 'external_order_id', ignoreDuplicates: true });
      if (error) throw new Error('kit_order_creation_failed');
      const { data, error: readError } = await db.from('orders').select('id,user_id,status,payment_reference,order_details')
        .eq('external_order_id', row.external_order_id).single();
      if (readError || !data || data.user_id !== null || data.status === 'pending_payment' || data.payment_reference !== row.payment_reference || data.order_details?.supplier_kit !== true) {
        throw new Error('existing_order_contract_conflict');
      }
      return data.id;
    },
    async confirmVisible(id: string, e: AnyKitEvidence): Promise<boolean> {
      const { data, error } = await db.from('orders').select('external_order_id,user_id,status,payment_reference,order_details').eq('id',id).single();
      if (error || !data || data.external_order_id !== e.order.id || data.user_id !== null || data.status === 'pending_payment' || data.payment_reference !== kitPaymentReference(e)) return false;
      const expected = kitOrderRow(e).order_details;
      const d = data.order_details;
      const common = d?.supplier_kit === true && d.ghl_location_id === KIT_LOCATION && d.phone === e.contact.phone
        && Object.entries(expected.shipping_address).every(([key,value]) => d.shipping_address?.[key] === value)
        && Array.isArray(d.order?.line_items) && d.order.line_items.length === expected.order.line_items.length
        && expected.order.line_items.every((item,index) => d.order.line_items[index]?.title === item.title && d.order.line_items[index]?.quantity === 1);
      if (!common) return false;
      if (!isGhlKitEvidence(e)) return true;
      return d.payment_provider === 'ghl_payment_link' && d.ghl_transaction_id === e.payment.id
        && d.ghl_payment_link_id === e.ghl.sourceId && d.ghl_product_id === e.ghl.productId
        && d.shipping_address_source === 'GHL order contactSnapshot captured at purchase';
    },
    async reserve(locationId: string, orderId: string, rowId: string): Promise<boolean> {
      if (locationId !== KIT_LOCATION) throw new Error('location_mismatch');
      const { error } = await db.from('hair_system_kit_deliveries').insert({ location_id:locationId,ghl_order_id:orderId,order_id:rowId });
      if (error?.code === '23505') return false;
      if (error) throw new Error('delivery_reservation_failed');
      return true;
    },
    async releaseBeforeSend(orderId: string) {
      const { data, error } = await db.from('hair_system_kit_deliveries').delete()
        .eq('location_id', KIT_LOCATION).eq('ghl_order_id', orderId).eq('status', 'reserved').select('id');
      if (error || data?.length !== 1) throw new Error('pre_send_reservation_release_failed');
    },
    async finish(orderId: string, status: 'sent' | 'uncertain', messageId: string | null) {
      const { data, error } = await db.from('hair_system_kit_deliveries').update({ status,message_id:messageId,
        reason:status === 'uncertain' ? 'Delivery outcome uncertain; manual reconciliation required. No automatic retry.' : null,
        completed_at:new Date().toISOString() }).eq('location_id',KIT_LOCATION).eq('ghl_order_id',orderId).eq('status','reserved').select('id');
      if (error || data?.length !== 1) throw new Error('reservation_audit_unconfirmed');
    },
  };
}
