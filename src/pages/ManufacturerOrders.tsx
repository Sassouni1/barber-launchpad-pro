import { ColorRingOrdersAdmin } from "@/components/admin/ColorRingOrdersAdmin";
import { useState, useMemo, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAllOrders, useUpdateTracking, useReopenOrder, useMarkOrderPlaced, useUndoOrderPlaced, useDeleteOrder, useToggleSupplierPaid, TRACKING_ADDED_AT_KEY, TRACKING_CARRIER_KEY, REOPEN_HISTORY_KEY, type TrackingCarrier } from '@/hooks/useOrders';
import { useAuth } from '@/hooks/useAuth';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Truck, Check, CheckCircle2, Circle, Search, Copy, Trash2, Pencil, RotateCcw, Package } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import type { Tables } from '@/integrations/supabase/types';
import { manufacturerOrderView, highlightedOrderFromQuery } from '@/lib/manufacturerOrderDetails';
import { isNewOrderOverdue } from '@/lib/manufacturerOrderUrgency';
import { KIT_MANIFEST } from '@/lib/supplierKitOrder';
import { supplierPriceFor, supplierPaymentState } from '@/lib/supplierPrice';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { AdditionalTracking } from '@/components/orders/AdditionalTracking';
import { useSupplierCompletion, useAdditionalTracking, useShippingLocations } from '@/hooks/useOrders';
import { changeExtraPackage, extraPackages, reopenTrackingDetails, type ExtraChange } from '../../supabase/functions/_shared/supplierTracking';
import { shippingLocationUpdate, shippingLocations, shipmentProgress, type ShippingLocations } from '../../supabase/functions/_shared/supplierShippingLocations';
import { ManualKitRecovery } from '@/components/admin/ManualKitRecovery';
import { ManualIndividualOrder } from '@/components/admin/ManualIndividualOrder';

import { supplierOrderSection, isSupplierCompleted } from '../../supabase/functions/_shared/supplierOrderLifecycle';

type Order = Tables<'orders'>;
const TRACKING_CARRIERS: TrackingCarrier[] = ['DHL', 'FedEx', 'Other'];

function savedTrackingCarrier(order: Order): TrackingCarrier | null {
  const details = order.order_details;
  const value = details && typeof details === 'object' && !Array.isArray(details)
    ? details[TRACKING_CARRIER_KEY]
    : null;
  return TRACKING_CARRIERS.find(carrier => carrier === value) ?? null;
}

function awaitsSecondTracking(order: Order): boolean {
  if (!order.tracking_number || shippingLocations(order.order_details) !== 'two') return false;
  const progress = shipmentProgress(order.order_details, order.tracking_number, savedTrackingCarrier(order));
  return !progress.hasSecondTracking;
}

const statusColors: Record<string, string> = {
  new: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30',
  kit: 'border-border bg-muted/40 text-muted-foreground',
  overdue: 'bg-red-500/15 text-red-400 border-red-500/50',
  tracking: 'border-blue-400/80 bg-blue-500/25 px-3 py-1 text-sm font-bold text-blue-200',
  shipped: 'bg-green-500/10 text-green-500 border-green-500/30',
};

function getDisplayStatus(order: Order, overdue: boolean, isKit: boolean): { label: string; color: string } {
  if (isSupplierCompleted(order)) return { label: 'Completed / Shipped', color: statusColors.shipped };
  if (awaitsSecondTracking(order)) return { label: 'Shipped · Awaiting Second Tracking', color: statusColors.tracking };
  if (order.tracking_number) return { label: 'In Progress · Tracking Added', color: statusColors.tracking };
  if (order.status === 'pending') return overdue
    ? { label: isKit ? 'New Hair System Kit · Overdue' : 'New Order · Overdue', color: statusColors.overdue }
    : { label: isKit ? 'New Hair System Kit' : 'New Order', color: isKit ? statusColors.kit : statusColors.new };
  return { label: 'Needs Tracking', color: statusColors.tracking };
}

interface OrderCardProps {
  order: Order;
  now: number;
  index?: number;
  isHighlighted?: boolean;
  kitLabelPreview?: boolean;
  isSamplePreview?: boolean;
  editingId: string | null;
  trackingNumber: string;
  trackingCarrier: TrackingCarrier | null;
  shippingMode: ShippingLocations;
  reopenNote: string;
  setEditingId: (id: string | null) => void;
  setTrackingNumber: (v: string) => void;
  setTrackingCarrier: (v: TrackingCarrier | null) => void;
  setShippingMode: (v: ShippingLocations) => void;
  setReopenNote: (v: string) => void;
  onSave: (orderId: string) => void;
  onReopen: (orderId: string) => void;
  isSaving: boolean;
  isReopening: boolean;
  onOrderPlaced: (orderId: string) => void;
  isPlacingOrder: boolean;
  onUndoOrderPlaced: (orderId: string) => void;
  isUndoingOrder: boolean;
  isPast?: boolean;
  onDelete?: (orderId: string) => void;
  onToggleSupplierPaid?: (orderId: string, paid: boolean) => void;
  isTogglingPaid?: boolean;
  onExtraTracking?: (order: Order, change: ExtraChange) => Promise<void>;
  onShippingMode?: (order: Order, mode: ShippingLocations) => Promise<void>;
  isSavingMode?: boolean;
  isSavingExtra?: boolean;
  onCompletion?: (order: Order, completed: boolean) => void;
  isCompleting?: boolean;
  hidePrivateDetails?: boolean;
}

function CopyBtn({ text, label }: { text: string; label?: string }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        navigator.clipboard.writeText(text);
        toast.success(`${label || 'Text'} copied`);
      }}
      className="text-muted-foreground hover:text-foreground transition-colors p-0.5"
    >
      <Copy className="w-3.5 h-3.5" />
    </button>
  );
}

function OrderCard({ order, now, index, isHighlighted = false, kitLabelPreview = false, isSamplePreview = false, editingId, trackingNumber, trackingCarrier, shippingMode, reopenNote, setEditingId, setTrackingNumber, setTrackingCarrier, setShippingMode, setReopenNote, onSave, onReopen, isSaving, isReopening, onOrderPlaced, isPlacingOrder, onUndoOrderPlaced, isUndoingOrder, isPast, onDelete, onToggleSupplierPaid, isTogglingPaid, onExtraTracking, onShippingMode, isSavingExtra, isSavingMode, onCompletion, isCompleting, hidePrivateDetails = false }: OrderCardProps) {
  const supplierPaidAt = (order as { supplier_paid_at?: string | null }).supplier_paid_at ?? null;
  const supplierPrice = supplierPriceFor(order.order_details);
  const paymentState = supplierPaymentState(supplierPaidAt, order.tracking_number);
  const trackingInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (editingId === order.id && trackingCarrier) trackingInputRef.current?.focus();
  }, [editingId, order.id, trackingCarrier]);
  const details = order.order_details as Record<string, unknown> | null;
  const view = manufacturerOrderView({ orderDetails: details, customerName: order.customer_name, customerEmail: order.customer_email });
  const { specs, items: lineItems, shippingMethod, shippingAddress } = view;
  const barber = { name: view.name, phone: view.phone };
  const savedCarrier = savedTrackingCarrier(order);
  const savedMode = shippingLocations(details);
  const progress = shipmentProgress(details, order.tracking_number, savedCarrier);
  const waitingForSecond = awaitsSecondTracking(order);
  const reopenHistory = details && Array.isArray(details[REOPEN_HISTORY_KEY])
    ? details[REOPEN_HISTORY_KEY] as Array<{ tracking_number?: string; note?: string }>
    : [];
  const lastReopen = reopenHistory.at(-1);
  const isReopened = reopenHistory.length > 0 && order.status === 'processing' && !order.tracking_number;
  const overdue = !isPast && !order.tracking_number && order.status === 'pending' && isNewOrderOverdue(order.order_date, now);
  const showOverdue = overdue && !hidePrivateDetails;
  const needsTracking = !isPast && !order.tracking_number && order.status === 'processing';
  const displayStatus = isPast && !order.tracking_number && !isReopened
    ? { label: 'Past Order', color: 'bg-muted text-muted-foreground border-border' }
    : getDisplayStatus(order, showOverdue, view.isKit || kitLabelPreview);

  const buildCopyAllText = () => {
    const lines: string[] = [];
    if (barber.name) lines.push(`Name: ${barber.name}`);
    if (!hidePrivateDetails && barber.phone) lines.push(`Phone: ${barber.phone}`);
    if (!hidePrivateDetails && view.email) lines.push(`Email: ${view.email}`);
    if (view.isKit) lines.push('Order type: HAIR SYSTEM KIT — order all items together');
    if (lineItems.length > 0) lines.push(`${view.isKit ? 'Kit contents' : 'Product'}: ${lineItems.join(', ')}`);
    specs.forEach(s => lines.push(`${s.label}: ${s.value}`));
    if (shippingMethod) lines.push(`Shipping method: ${shippingMethod}`);
    if (!hidePrivateDetails) lines.push(`Shipping address: ${shippingAddress.join(', ') || 'Not provided'}`);
    if (view.notes) lines.push(`Order notes: ${view.notes}`);
    if (view.instruction) lines.push(view.instruction);
    if (order.tracking_number) lines.push(`Tracking: ${savedCarrier ? `${savedCarrier} ` : ''}${order.tracking_number}`);
    extraPackages(details).forEach((p, i) => lines.push(`Package ${i + 2}: ${p.carrier} ${p.tracking_number}${p.tracking_url ? ` · ${p.tracking_url}` : ''}`));
    return lines.join('\n');
  };

  return (
    <Card id={isHighlighted ? 'supplier-linked-order' : undefined} className={isHighlighted ? 'border-amber-400 bg-amber-500/10 ring-2 ring-amber-400 shadow-lg shadow-amber-500/10' : showOverdue ? 'border-red-500/60 bg-red-500/10' : needsTracking || waitingForSecond ? 'border-blue-400/70 bg-blue-500/10' : 'border-border/50'}>
      <CardContent className="p-4 sm:p-5">
        <div className="flex flex-col gap-3">
          {isHighlighted && <p className="text-sm font-semibold text-amber-300">Order linked from email</p>}
          {(view.isKit || kitLabelPreview) && (
            <div className="rounded-lg border border-muted-foreground/60 bg-card px-4 py-2" aria-label="Hair system kit order">
              <div className="flex items-center gap-2 text-2xl font-normal uppercase tracking-tight text-foreground sm:text-3xl">
                <Package className="h-5 w-5 shrink-0" aria-hidden="true" />
                Hair System Kit
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{kitLabelPreview ? 'Visual example only — Sierra’s saved order is still a regular hair system.' : 'Order every item below together as one kit.'}</p>
            </div>
          )}
          <div className="flex flex-wrap items-start gap-3">
            <div className="min-w-0 basis-[220px] flex-1 space-y-1">
              <div className="flex items-center gap-3 flex-wrap">
                {index != null && <span className="text-sm font-mono text-muted-foreground">#{index}</span>}
                <span className="font-medium break-words">{barber.name || 'Unknown'}</span>
                <Badge variant="outline" className={displayStatus.color}>
                  {needsTracking && <Truck className="mr-1.5 h-4 w-4" />}
                  {displayStatus.label}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                {format(new Date(order.order_date), 'MMM d, yyyy h:mm a')}
              </p>
              {!hidePrivateDetails && <div className="flex items-center gap-2 flex-wrap pt-1" aria-label="Supplier payment">
                <span className={`rounded-md border px-2 py-0.5 text-sm font-semibold ${supplierPrice.amount === null ? 'border-orange-500/50 text-orange-400' : 'border-border text-foreground'}`}>
                  {supplierPrice.amount === null ? supplierPrice.label : `Supplier price ${supplierPrice.label}`}
                </span>
                {onToggleSupplierPaid ? (
                  <label className="flex items-center gap-2 rounded-md border border-border px-2 py-0.5 text-sm cursor-pointer">
                    <Checkbox checked={paymentState.paid} disabled={isTogglingPaid}
                      onCheckedChange={(v) => onToggleSupplierPaid(order.id, v === true)} aria-label="Paid" />
                    Paid
                  </label>
                ) : null}
                <Badge variant="outline" className={paymentState.paid ? statusColors.shipped : 'border-border text-muted-foreground'}>
                  {paymentState.paid && supplierPaidAt
                    ? <><Check className="mr-1 h-3.5 w-3.5" />Paid · {format(new Date(supplierPaidAt), 'MMM d, yyyy')}</>
                    : 'Unpaid'}
                </Badge>
                {paymentState.readyForShipment && (
                  <Badge variant="outline" className="border-border text-foreground">Ready for Shipment</Badge>
                )}
              </div>}
              {order.external_order_id && <p className="text-xs text-muted-foreground break-all">Order reference: {order.external_order_id}</p>}
              {view.sequence && <p className="text-xs text-muted-foreground">{view.sequence}</p>}
              {order.tracking_number && (
                <p className="text-sm flex items-center gap-1.5 flex-wrap">
                  Tracking: {savedCarrier && <span className="font-semibold">{savedCarrier}</span>}
                  <span className="font-mono break-all">{order.tracking_number}</span>
                  <CopyBtn text={order.tracking_number} label="Tracking" />
                  {order.tracking_url && savedCarrier && <a href={order.tracking_url} target="_blank" rel="noopener noreferrer" className="text-primary underline">Track package</a>}
                </p>
              )}
              {waitingForSecond && <p className="text-sm font-medium text-blue-200">Waiting for second package tracking</p>}
              {lastReopen && (
                <p className="text-xs text-muted-foreground">
                  Previously reopened from tracking {lastReopen.tracking_number}{lastReopen.note ? ` — ${lastReopen.note}` : ''}
                </p>
              )}
              {order.tracking_number && onExtraTracking && <AdditionalTracking details={details} primaryCarrier={savedCarrier} pending={isSavingExtra || isSavingMode} isPreview={isSamplePreview} onChange={change => onExtraTracking(order, change)} onModeChange={onShippingMode ? mode => onShippingMode(order, mode) : undefined} />}
            </div>

            {(!isPast || order.tracking_number || isReopened || onDelete) && <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center">
              <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
                {!isPast && !order.tracking_number && (order.status === 'pending' || order.status === 'processing') && (
                  <Button
                    variant="outline"
                    aria-pressed={order.status === 'processing'}
                    title={order.status === 'processing' ? 'Click to unmark order placed' : 'Click to mark order placed'}
                    onClick={() => order.status === 'processing' ? onUndoOrderPlaced(order.id) : onOrderPlaced(order.id)}
                    disabled={isPlacingOrder || isUndoingOrder}
                    className={`h-auto min-h-10 w-40 whitespace-normal px-2 py-2 text-xs font-semibold leading-tight shadow-sm sm:w-auto sm:min-w-[162px] sm:px-4 sm:text-sm ${order.status === 'processing' ? 'border-green-500/60 bg-green-500/10 text-green-500 hover:bg-green-500/20 hover:text-green-400' : 'border-primary/70 bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary'}`}
                  >
                    {order.status === 'processing' ? <CheckCircle2 className="mr-1" /> : <Circle className="mr-1" />}
                    {order.status === 'processing' ? 'Order placed' : 'Mark as Order Placed'}
                  </Button>
                )}
                {(!isPast || order.tracking_number || isReopened) && (
                  <Popover open={editingId === order.id} onOpenChange={(open) => {
                    if (open) {
                      setEditingId(order.id);
                      setTrackingNumber(order.tracking_number || '');
                      setTrackingCarrier(savedCarrier);
                      setShippingMode(order.tracking_number ? savedMode ?? 'one' : 'one');
                      setReopenNote('');
                    } else setEditingId(null);
                  }}>
                    <PopoverTrigger asChild>
                      <Button className="w-40 border border-amber-300 bg-amber-400 text-black font-semibold shadow-sm hover:bg-amber-300 hover:text-black sm:w-auto sm:min-w-[132px]">
                        {order.tracking_number ? <Pencil className="w-4 h-4 mr-1" /> : <Truck className="w-4 h-4 mr-1" />}
                        {order.tracking_number ? 'Manage Order' : 'Add Tracking'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent align="end" sideOffset={8} className="w-[min(20rem,calc(100vw-2rem))] max-h-[80vh] overflow-y-auto border-border bg-card p-3 shadow-xl">
                      <div className="flex flex-col gap-2">
                  {!order.tracking_number && <>
                    <Button type="button" size="sm" variant="outline" aria-pressed={shippingMode === 'two'} className={`w-fit max-w-full whitespace-normal text-xs font-semibold ${shippingMode === 'two' ? 'border-amber-400 bg-amber-400/25 text-amber-300 hover:bg-amber-400/35 hover:text-amber-200' : 'border-primary/60 bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary'}`} onClick={() => setShippingMode(shippingMode === 'two' ? 'one' : 'two')}>
                      {shippingMode === 'two' && <Check className="mr-1.5 h-4 w-4" />}{shippingMode === 'two' ? 'Shipping from two locations' : 'Shipping from two locations?'}
                    </Button>
                    {shippingMode === 'two' && <p className="text-xs text-muted-foreground">Save tracking for both packages before this order is complete.</p>}
                  </>}
                  <span className="text-xs font-medium text-muted-foreground">Carrier</span>
                  <div role="group" aria-label="Shipping carrier" className="grid grid-cols-3 gap-1.5">
                    {TRACKING_CARRIERS.map(carrier => (
                      <Button key={carrier} size="sm" type="button" variant="outline" className={`px-1 text-xs font-semibold ${trackingCarrier === carrier ? 'border-primary bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground' : 'border-primary/60 bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary'}`} aria-pressed={trackingCarrier === carrier} onClick={() => setTrackingCarrier(carrier)}>
                        {carrier}
                      </Button>
                    ))}
                  </div>
                  {(trackingCarrier || order.tracking_number) && <Input
                    ref={trackingInputRef}
                    placeholder="Tracking #"
                    aria-label="Tracking number"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    className="w-full border-amber-400 bg-amber-400/5 ring-2 ring-amber-400/60 focus-visible:border-amber-300 focus-visible:ring-amber-300"
                  />}
                  {order.tracking_number && <Input
                    placeholder="Issue or reason (optional)"
                    aria-label="Issue or reason for reopening"
                    value={reopenNote}
                    onChange={(e) => setReopenNote(e.target.value)}
                    className="w-full"
                  />}
                  <div className="flex flex-wrap items-center gap-2">
                    <Button size="sm" onClick={() => onSave(order.id)} disabled={isSaving || isReopening || !trackingCarrier || !trackingNumber.trim()} aria-label="Save tracking">
                      <Check className="w-4 h-4 mr-1" /> Save tracking
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>Cancel</Button>
                  </div>
                  {order.tracking_number && <Button size="sm" variant="outline" className="w-full border-primary/40 text-primary hover:bg-primary/10 hover:text-primary" onClick={() => onReopen(order.id)} disabled={isSaving || isReopening}>
                    <RotateCcw className="w-4 h-4 mr-1" /> Issue / Reopen Order
                  </Button>}
                      </div>
                    </PopoverContent>
                  </Popover>
                )}
                  {order.tracking_number && !savedMode && onCompletion && <Button type="button" size="sm" variant="outline" disabled={isCompleting || isSavingExtra || isSaving || isReopening} className={isSupplierCompleted(order) ? undefined : 'border-primary/80 text-primary hover:border-primary hover:bg-primary/10 hover:text-primary focus-visible:border-primary focus-visible:ring-primary/50'} onClick={() => onCompletion(order, !isSupplierCompleted(order))}>
                    {isSupplierCompleted(order) ? <RotateCcw className="mr-1.5 h-4 w-4" /> : <CheckCircle2 className="mr-1.5 h-4 w-4" />}
                    {isSupplierCompleted(order) ? 'Undo Completed' : 'Mark Complete'}
                  </Button>}
                  {onDelete && (
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label="Delete order"
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => {
                        if (window.confirm('Delete this order?')) {
                          onDelete(order.id);
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
              </div>
            </div>}
          </div>

          {view.isKit ? (
            <div className="border-l-2 border-primary/30 pl-3">
              <div className="mb-2 flex items-center gap-2 font-bold text-foreground">
                <span>Kit contents · {lineItems.length} items</span>
                {!!lineItems.length && <CopyBtn text={lineItems.join('\n')} label="Kit contents" />}
              </div>
              {lineItems.length ? (
                <ul className="space-y-1.5 text-sm font-medium text-foreground">
                  {lineItems.map((item, i) => <li key={`${item}-${i}`} className="flex gap-2"><span className="text-primary" aria-hidden="true">•</span><span>{item}</span></li>)}
                </ul>
              ) : <p className="text-sm text-muted-foreground">Kit contents not provided</p>}
            </div>
          ) : (
            <div className="min-w-0 text-sm text-muted-foreground border-l-2 border-primary/30 pl-3 flex items-center gap-1.5">
              <span className="min-w-0 break-words"><strong>Product:</strong> {lineItems.join(', ') || 'Not provided'}</span>
              {!!lineItems.length && <CopyBtn text={lineItems.join(', ')} label="Product" />}
            </div>
          )}

          {((!hidePrivateDetails && (barber.phone || view.email || shippingAddress.length > 0)) || specs.length > 0 || shippingMethod || view.notes || view.instruction) && (
            <div className="flex flex-col gap-1.5">
              {!hidePrivateDetails && barber.phone && (
                <div className="text-sm flex items-center gap-1.5">
                  <span className="text-muted-foreground">Phone: </span>
                  <span className="font-medium">{barber.phone}</span>
                  <CopyBtn text={barber.phone} label="Phone" />
                </div>
              )}
              {!hidePrivateDetails && view.email && <div className="text-sm flex items-center gap-1.5"><span className="text-muted-foreground">Email: </span><span className="font-medium break-all">{view.email}</span><CopyBtn text={view.email} label="Email" /></div>}
              {specs.map((spec, i) => (
                <div key={i} className="text-sm flex items-center gap-1.5">
                  <span className="text-muted-foreground">{spec.label}: </span>
                  <span className={spec.label === 'Curl pattern' && spec.value === 'Water waves'
                    ? 'rounded-sm bg-amber-300 px-1 font-bold text-black'
                    : 'font-medium'}>{spec.value}</span>
                  <CopyBtn text={spec.value} label={spec.label} />
                </div>
              ))}
              {shippingMethod && (
                <div className="text-sm flex items-center gap-1.5">
                  <span className="text-muted-foreground">Shipping method: </span>
                  <span className="font-medium">{shippingMethod}</span>
                  <CopyBtn text={shippingMethod} label="Shipping method" />
                </div>
              )}
              {!hidePrivateDetails && <div className="min-w-0 text-sm flex items-start gap-1.5"><span className="text-muted-foreground shrink-0">Shipping address: </span><span className="min-w-0 break-words font-medium">{shippingAddress.join(', ') || 'Not provided'}</span>{!!shippingAddress.length && <CopyBtn text={shippingAddress.join(', ')} label="Shipping address" />}</div>}
              {view.notes && <div className="text-sm flex items-start gap-1.5"><span className="text-muted-foreground shrink-0">Order notes: </span><span className="font-medium whitespace-pre-wrap">{view.notes}</span><CopyBtn text={view.notes} label="Order notes" /></div>}
              {view.instruction && <div className="text-sm font-medium text-primary">{view.instruction}</div>}
            </div>
          )}

          <div className="pt-1">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(buildCopyAllText());
                toast.success('All order details copied');
              }}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
            >
              <Copy className="w-3 h-3" />
              Copy All
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function kitPreviewOrder(now: number, status: 'pending' | 'processing'): Order {
  const timestamp = new Date(status === 'pending' ? now - 7 * 24 * 60 * 60 * 1000 : now).toISOString();
  return {
    id: `kit-preview-${status}`,
    checkout_draft_id: null,
    created_at: timestamp,
    customer_email: 'sample@example.com',
    customer_name: 'Sample Buyer',
    external_order_id: `KIT-PREVIEW-${status.toUpperCase()}`,
    order_date: timestamp,
    order_details: {
      supplier_kit: true,
      full_name: 'Sample Buyer',
      phone: '(555) 010-0000',
      shipping_address: { name: 'Sample Buyer', address1: '123 Example Street', city: 'Example City', state: 'CA', postal_code: '90000', country: 'US', method: 'Shipping' },
      order: { line_items: KIT_MANIFEST.map(item => ({ ...item })) },
    },
    payment_reference: null,
    status,
    stripe_checkout_session_id: null,
    system_index: null,
    tracking_number: null,
    tracking_seen: false,
    tracking_url: null,
    updated_at: timestamp,
    user_id: null,
  };
}

function KitOrderPreview({ now, completedTarget }: { now: number; completedTarget: HTMLDivElement | null }) {
  const [previewOrders, setPreviewOrders] = useState<Order[]>(() => [
    kitPreviewOrder(Date.now(), 'processing'),
    kitPreviewOrder(Date.now(), 'pending'),
  ]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingCarrier, setTrackingCarrier] = useState<TrackingCarrier | null>(null);
  const [shippingMode, setShippingMode] = useState<ShippingLocations>('one');
  const [reopenNote, setReopenNote] = useState('');
  const updatePreview = (orderId: string, change: (order: Order) => Order) =>
    setPreviewOrders(orders => orders.map(order => order.id === orderId ? change(order) : order));

  const resetPreview = () => {
    setPreviewOrders([kitPreviewOrder(Date.now(), 'processing'), kitPreviewOrder(Date.now(), 'pending')]);
    setEditingId(null);
    setTrackingNumber('');
    setTrackingCarrier(null);
    setShippingMode('one');
    setReopenNote('');
  };

  const previewProps = {
    isSamplePreview: true,
    now, editingId, trackingNumber, trackingCarrier, shippingMode, reopenNote,
    setEditingId, setTrackingNumber, setTrackingCarrier, setShippingMode, setReopenNote,
    isSaving: false, isReopening: false, isPlacingOrder: false, isUndoingOrder: false,
    isTogglingPaid: false,
    onToggleSupplierPaid: (orderId: string, paid: boolean) => {
      updatePreview(orderId, order => ({ ...order, supplier_paid_at: paid ? new Date().toISOString() : null }));
      toast.success(paid ? 'Preview: supplier marked paid' : 'Preview: supplier marked unpaid');
    },
    onOrderPlaced: (orderId: string) => {
      updatePreview(orderId, order => ({ ...order, status: 'processing' }));
      toast.success('Preview: order marked placed');
    },
    onUndoOrderPlaced: (orderId: string) => {
      updatePreview(orderId, order => ({ ...order, status: 'pending' }));
      toast.success('Preview: order returned to New Order');
    },
    onSave: (orderId: string) => {
      const number = trackingNumber.trim();
      if (!number || !trackingCarrier) return;
      const carrier = trackingCarrier;
      updatePreview(orderId, order => {
        const details = order.order_details && typeof order.order_details === 'object' && !Array.isArray(order.order_details)
          ? { ...order.order_details } : {};
        details[TRACKING_ADDED_AT_KEY] = order.tracking_number
          ? details[TRACKING_ADDED_AT_KEY] || order.updated_at : new Date().toISOString();
        details[TRACKING_CARRIER_KEY] = carrier;
        const trackingUrl = carrier === 'FedEx'
          ? `https://www.fedex.com/fedextrack/?trknbr=${encodeURIComponent(number)}`
          : carrier === 'DHL'
            ? `https://www.dhl.com/us-en/home/tracking.html?submit=1&tracking-id=${encodeURIComponent(number)}`
            : null;
        const flow = shippingLocationUpdate(details, number, carrier, shippingMode, new Date().toISOString());
        return { ...order, ...flow, tracking_number: number, tracking_url: trackingUrl, order_details: flow.order_details as Order['order_details'] };
      });
      setEditingId(null);
      setTrackingNumber('');
      setTrackingCarrier(null);
      toast.success('Preview: tracking added');
    },
    onReopen: (orderId: string) => {
      updatePreview(orderId, order => {
        if (!order.tracking_number) return order;
        const details = reopenTrackingDetails(order.order_details, order.tracking_number, order.tracking_url, new Date().toISOString(), reopenNote.trim());
        return { ...order, status: 'processing', tracking_number: null, tracking_url: null, tracking_seen: false, order_details: details as Order['order_details'] };
      });
      setEditingId(null);
      setTrackingNumber('');
      setTrackingCarrier(null);
      setReopenNote('');
      toast.success('Preview: order reopened');
    },
    onShippingMode: async (order: Order, mode: ShippingLocations) => {
      updatePreview(order.id, previous => {
        const carrier = savedTrackingCarrier(previous);
        const flow = shippingLocationUpdate(previous.order_details, previous.tracking_number, carrier, mode, new Date().toISOString());
        return { ...previous, ...flow, order_details: flow.order_details as Order['order_details'] };
      });
    },
    onExtraTracking: async (order: Order, change: ExtraChange) => {
      updatePreview(order.id, previous => {
        const details = changeExtraPackage(previous.order_details, previous.tracking_number, change, new Date().toISOString(), previous.updated_at);
        const mode = shippingLocations(details);
        const flow = mode ? shippingLocationUpdate(details, previous.tracking_number, savedTrackingCarrier(previous), mode, new Date().toISOString())
          : { status: previous.status, order_details: details };
        return { ...previous, ...flow, order_details: flow.order_details as Order['order_details'] };
      });
    },
  };

  return (
    <>
    <section aria-label="Kit order preview" className="space-y-4 rounded-xl border border-dashed border-border/70 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold">Kit order preview</h2>
          <p className="text-sm text-muted-foreground">Try the order and tracking buttons. Changes stay in this preview; no order or email is created.</p>
        </div>
        <Button type="button" size="sm" variant="outline" onClick={resetPreview}>Reset preview</Button>
      </div>
      <div className="space-y-3">
        {previewOrders.filter(order => !awaitsSecondTracking(order) && !isSupplierCompleted(order)).map(order => <OrderCard key={order.id} order={order} {...previewProps} />)}
      </div>
      {previewOrders.some(awaitsSecondTracking) && (
        <div className="space-y-3 border-t border-blue-400/40 pt-4">
          <h3 className="font-display text-lg font-semibold text-blue-200">Awaiting Second Tracking</h3>
          <p className="text-sm text-muted-foreground">First package has tracking. This order stays on hold until both locations have tracking numbers.</p>
          {previewOrders.filter(awaitsSecondTracking).map(order => <OrderCard key={order.id} order={order} {...previewProps} />)}
        </div>
      )}
    </section>
    {completedTarget && previewOrders.some(isSupplierCompleted) && createPortal(
      <div className="space-y-3">
        <p className="text-xs text-muted-foreground">Kit sample preview · no real order was created</p>
        {previewOrders.filter(isSupplierCompleted).map(order => <OrderCard key={order.id} order={order} {...previewProps} />)}
      </div>,
      completedTarget,
    )}
    </>
  );
}

function PublicSupplierLayout({ children }: { children: React.ReactNode; isAdminView?: boolean }) {
  return <div className="min-h-screen bg-background"><main className="p-4 md:p-8">{children}</main></div>;
}

export default function ManufacturerOrders({ adminView = false, hidePrivateDetails = false }: { adminView?: boolean; hidePrivateDetails?: boolean }) {
  const location = useLocation();
  const { isAdmin, user } = useAuth();
  // /newtimes (non-admin view) is public and always uses the scoped supplier access layer.
  const publicSupplier = !adminView;
  const { data: orders, isLoading } = useAllOrders(publicSupplier);
  const updateTracking = useUpdateTracking(publicSupplier);
  const additionalTracking = useAdditionalTracking(publicSupplier);
  const shippingLocationsMutation = useShippingLocations(publicSupplier);
  const completion = useSupplierCompletion(publicSupplier);
  const reopenOrder = useReopenOrder(publicSupplier);
  const markOrderPlaced = useMarkOrderPlaced(publicSupplier);
  const undoOrderPlaced = useUndoOrderPlaced(publicSupplier);
  const deleteOrder = useDeleteOrder();
  const canMarkSupplierPaid = publicSupplier && isAdmin && user?.email?.toLowerCase() === 'chris@invasiondigitalmedia.com';
  const toggleSupplierPaid = useToggleSupplierPaid();
  const Layout = !user && !adminView ? PublicSupplierLayout : DashboardLayout;
  const canDeleteOrders = adminView && isAdmin && user?.email?.toLowerCase() === 'chris@invasiondigitalmedia.com';
  const [editingId, setEditingId] = useState<string | null>(null);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingCarrier, setTrackingCarrier] = useState<TrackingCarrier | null>(null);
  const [shippingMode, setShippingMode] = useState<ShippingLocations>('one');
  const [reopenNote, setReopenNote] = useState('');
  const [search, setSearch] = useState('');
  const highlightedOrderId = highlightedOrderFromQuery(location.search);
  const lastScrolledOrderRef = useRef('');
  const [now, setNow] = useState(() => Date.now());
  const [completedPreviewTarget, setCompletedPreviewTarget] = useState<HTMLDivElement | null>(null);
  const showKitPreview = !hidePrivateDetails && new URLSearchParams(location.search).get('preview_kit') === '1';
  const previewKitLabelOnSierra = new URLSearchParams(location.search).get('preview_kit') === 'sierra';

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!highlightedOrderId || isLoading || !orders?.some(order => order.id === highlightedOrderId || order.external_order_id === highlightedOrderId)) return;
    if (lastScrolledOrderRef.current === highlightedOrderId) return;
    const frame = window.requestAnimationFrame(() => {
      const linkedOrder = document.getElementById('supplier-linked-order');
      if (!linkedOrder) return;
      linkedOrder.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
      lastScrolledOrderRef.current = highlightedOrderId;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [highlightedOrderId, isLoading, orders]);

  const handleSave = async (orderId: string) => {
    try {
      if (!trackingCarrier) throw new Error('Choose DHL, FedEx, or Other.');
      await updateTracking.mutateAsync({ orderId, trackingNumber: trackingNumber.trim(), carrier: trackingCarrier, mode: shippingMode });
      toast.success('Tracking saved');
      setEditingId(null);
      setTrackingNumber('');
      setTrackingCarrier(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update tracking');
    }
  };

  const handleReopen = async (orderId: string) => {
    try {
      await reopenOrder.mutateAsync({ orderId, note: reopenNote });
      toast.success('Order moved back to Needs Tracking; previous tracking saved');
      setEditingId(null);
      setTrackingNumber('');
      setTrackingCarrier(null);
      setReopenNote('');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to reopen order');
    }
  };

  const handleOrderPlaced = async (orderId: string) => {
    try {
      await markOrderPlaced.mutateAsync(orderId);
      toast.success('Marked as ordered — needs tracking');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to mark order placed');
    }
  };

  const handleUndoOrderPlaced = async (orderId: string) => {
    try {
      await undoOrderPlaced.mutateAsync(orderId);
      toast.success('Order returned to New Order');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to undo order placed');
    }
  };

  const filterOrders = (list: typeof orders) => {
    if (!search.trim()) return list ?? [];
    const q = search.toLowerCase();
    return (list ?? []).filter(o => {
      const view = manufacturerOrderView({ orderDetails: o.order_details, customerName: o.customer_name, customerEmail: o.customer_email });
      return (
        view.name.toLowerCase().includes(q) ||
        (!hidePrivateDetails && view.phone.toLowerCase().includes(q)) ||
        (!hidePrivateDetails && o.customer_email?.toLowerCase().includes(q)) ||
        o.external_order_id?.toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q) ||
        o.tracking_number?.toLowerCase().includes(q) ||
        extraPackages(o.order_details).some(p => p.tracking_number.toLowerCase().includes(q))
      );
    });
  };

  const sortedOrders = useMemo(() => [...(orders ?? [])].sort((a, b) =>
    new Date(b.order_date).getTime() - new Date(a.order_date).getTime()
  ), [orders]);
  const currentOrders = filterOrders(sortedOrders.filter(o => supplierOrderSection(o, now) === 'current' && !awaitsSecondTracking(o)));
  const holdingOrders = filterOrders(sortedOrders.filter(o => supplierOrderSection(o, now) === 'current' && awaitsSecondTracking(o)));
  const completedOrders = filterOrders(sortedOrders.filter(o => supplierOrderSection(o, now) === 'completed'));
  const pastOrders = filterOrders(sortedOrders.filter(o => supplierOrderSection(o, now) === 'past'));

  const handleDelete = async (orderId: string) => {
    if (!canDeleteOrders) return;
    try {
      await deleteOrder.mutateAsync(orderId);
      toast.success('Order deleted');
    } catch {
      toast.error('Failed to delete order');
    }
  };

  const cardProps = {
    onCompletion: async (order: Order, completed: boolean) => {
      try {
        await completion.mutateAsync({ orderId: order.id, expectedUpdatedAt: order.updated_at, completed });
        toast.success(completed ? 'Order completed' : 'Returned to Current Orders; tracking kept');
      } catch (e) { toast.error(e instanceof Error ? e.message : 'Could not update completion'); }
    },
    isCompleting: completion.isPending,
    onExtraTracking: async (order: Order, change: ExtraChange) => {
      await additionalTracking.mutateAsync({ ...change, orderId: order.id, expectedUpdatedAt: order.updated_at });
      toast.success(change.action === 'remove_additional_tracking' ? 'Additional package removed' : 'Additional package saved');
    },
    isSavingExtra: additionalTracking.isPending,
    onShippingMode: async (order: Order, mode: ShippingLocations) => {
      try {
        await shippingLocationsMutation.mutateAsync({ orderId: order.id, expectedUpdatedAt: order.updated_at, mode });
        toast.success(mode === 'two' ? 'Waiting for second package tracking' : 'One-location shipping saved');
      } catch (e) { toast.error(e instanceof Error ? e.message : 'Could not change shipping locations'); }
    },
    isSavingMode: shippingLocationsMutation.isPending,
    now,
    editingId,
    trackingNumber,
    trackingCarrier,
    shippingMode,
    reopenNote,
    setEditingId,
    setTrackingNumber,
    setTrackingCarrier,
    setShippingMode,
    setReopenNote,
    onSave: handleSave,
    onReopen: handleReopen,
    isSaving: updateTracking.isPending,
    isReopening: reopenOrder.isPending,
    onOrderPlaced: handleOrderPlaced,
    isPlacingOrder: markOrderPlaced.isPending,
    onUndoOrderPlaced: handleUndoOrderPlaced,
    isUndoingOrder: undoOrderPlaced.isPending,
    onDelete: canDeleteOrders ? handleDelete : undefined,
    onToggleSupplierPaid: canMarkSupplierPaid ? async (orderId: string, paid: boolean) => {
      try {
        await toggleSupplierPaid.mutateAsync({ orderId, paid });
        toast.success(paid ? 'Marked Paid' : 'Marked Unpaid');
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Failed to update payment status');
      }
    } : undefined,
    isTogglingPaid: toggleSupplierPaid.isPending,
    hidePrivateDetails,
  };

  return (
    <Layout isAdminView={adminView}>
       <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold">Order Management</h1>
            <p className="text-muted-foreground text-sm mt-1">Place new orders, add tracking, and see past orders in one place.</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search orders..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {adminView && isAdmin && <><ColorRingOrdersAdmin /><ManualIndividualOrder /><ManualKitRecovery /></>}

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-10">
            {showKitPreview && (
              <KitOrderPreview now={now} completedTarget={completedPreviewTarget} />
            )}
            {([
              { title: 'Current Orders', description: 'Newest first. Marking an order as ordered changes its status to Needs Tracking without moving it.', list: currentOrders, empty: 'No current orders need action.' },
              { title: 'Awaiting Second Tracking', description: 'The first package has tracking. These orders stay on hold until the second package has tracking.', list: holdingOrders, empty: 'No orders are waiting for a second tracking number.' },
              { title: 'Completed / Shipped', description: 'Completed orders move to Past Orders eight days after completion; delivery is not confirmed here.', list: completedOrders, empty: 'No completed / shipped orders.' },
              { title: 'Past Orders', description: 'Older orders and orders completed at least eight days ago.', list: pastOrders, empty: 'No past orders.' },
            ] as const).filter(section => section.title !== 'Awaiting Second Tracking' || section.list.length > 0).map(section => (
              <section key={section.title} aria-label={section.title} className="space-y-4 border-t border-border/70 pt-6">
                <div className="flex items-baseline gap-3">
                  <h2 className="font-display text-xl font-semibold">{section.title}</h2>
                  <span className="text-sm text-muted-foreground">{section.list.length}</span>
                </div>
                <p className="text-sm text-muted-foreground">{section.description}</p>
                {showKitPreview && section.title === 'Completed / Shipped' && <div ref={setCompletedPreviewTarget} />}
                {section.list.length ? (
                  <div className="space-y-3">
                    {section.list.map((order, i) => (
                      <OrderCard key={order.id} order={order} index={i + 1} isHighlighted={order.id === highlightedOrderId || order.external_order_id === highlightedOrderId} isPast={section.title === 'Past Orders'} kitLabelPreview={previewKitLabelOnSierra && section.title === 'Current Orders' && order.customer_email?.toLowerCase() === 'sierrascreations@gmail.com'} {...cardProps} />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-border/70 px-5 py-8 text-sm text-muted-foreground">{section.empty}</div>
                )}
              </section>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
