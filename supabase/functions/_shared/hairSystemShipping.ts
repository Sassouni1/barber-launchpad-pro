export const STANDARD_SHIPPING_METHOD = "Shipping · $10";
// Stored ordinary-order value retained for downstream and historical compatibility.
export const RUSH_SHIPPING_METHOD = "Rush Ship (3 Days) · $50";
export const RUSH_SHIPPING_LABEL = "Rush Shipping (3 Days)";
export const RUSH_SHIPPING_UNAVAILABLE_MESSAGE = "Rush shipping is unavailable right now. Please choose standard shipping or check back on the next shipping day.";
export const PERM_PROCESSING_MESSAGE = "Note: Custom curl patterns add 4 days of processing for perming.";
export const RUSH_PERM_PROCESSING_MESSAGE = "Rush shipping speeds up transit, but your curl pattern still adds 4 days of processing.";

const supplierWeekday = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Shanghai",
  weekday: "short",
});

export function isRushShippingAvailable(now: Date = new Date()): boolean {
  const weekday = supplierWeekday.format(now);
  return weekday !== "Sat" && weekday !== "Sun";
}

export function shippingSelectionError(shippingSpeed: unknown, now: Date = new Date()): string | null {
  if (shippingSpeed !== STANDARD_SHIPPING_METHOD && shippingSpeed !== RUSH_SHIPPING_METHOD) {
    return "Please choose a shipping preference.";
  }
  if (shippingSpeed === RUSH_SHIPPING_METHOD && !isRushShippingAvailable(now)) {
    return RUSH_SHIPPING_UNAVAILABLE_MESSAGE;
  }
  return null;
}

export function shippingMethodLabel(shippingSpeed: unknown): string {
  return shippingSpeed === RUSH_SHIPPING_METHOD ? RUSH_SHIPPING_LABEL : String(shippingSpeed || "");
}

export function isPermedCurl(curl: unknown): boolean {
  const value = String(curl || "").trim();
  return Boolean(value && value !== "Standard" && value !== "Wave unit");
}

export function hasPermedCurl(systems: Array<{ curl?: unknown }>): boolean {
  return systems.some((system) => isPermedCurl(system.curl));
}
