import { describe, expect, it, mock } from "bun:test";
import {
  hasPermedCurl,
  isPermedCurl,
  isRushShippingAvailable,
  PERM_PROCESSING_MESSAGE,
  RUSH_PERM_PROCESSING_MESSAGE,
  RUSH_SHIPPING_METHOD,
  RUSH_SHIPPING_UNAVAILABLE_MESSAGE,
  shippingMethodLabel,
  shippingSelectionError,
  STANDARD_SHIPPING_METHOD,
} from "../supabase/functions/_shared/hairSystemShipping.ts";

const at = (iso: string) => new Date(iso);

describe("supplier-local rush shipping availability", () => {
  it("allows Friday through 23:59:59 and blocks Saturday at 00:00", () => {
    expect(isRushShippingAvailable(at("2026-12-04T15:59:59.999Z"))).toBe(true);
    expect(isRushShippingAvailable(at("2026-12-04T16:00:00.000Z"))).toBe(false);
  });

  it("blocks Sunday through 23:59:59 and allows Monday at 00:00", () => {
    expect(isRushShippingAvailable(at("2026-12-06T15:59:59.999Z"))).toBe(false);
    expect(isRushShippingAvailable(at("2026-12-06T16:00:00.000Z"))).toBe(true);
  });

  it("does not use the browser's Pacific weekday", () => {
    expect(isRushShippingAvailable(at("2026-12-04T17:00:00.000Z"))).toBe(false);
    expect(isRushShippingAvailable(at("2026-12-07T00:30:00.000Z"))).toBe(true);
  });

  it("keeps standard shipping available on weekends", () => {
    expect(shippingSelectionError(STANDARD_SHIPPING_METHOD, at("2026-12-05T12:00:00Z"))).toBeNull();
    expect(shippingSelectionError(STANDARD_SHIPPING_METHOD, at("2026-12-06T12:00:00Z"))).toBeNull();
  });

  it("rejects stale or tampered weekend rush before a mocked checkout side effect", () => {
    const createCheckout = mock(() => undefined);
    const validateThenCreate = () => {
      const error = shippingSelectionError(RUSH_SHIPPING_METHOD, at("2026-12-05T12:00:00Z"));
      if (error) throw new Error(error);
      createCheckout();
    };
    expect(validateThenCreate).toThrow(RUSH_SHIPPING_UNAVAILABLE_MESSAGE);
    expect(createCheckout).not.toHaveBeenCalled();
  });

  it("accepts the legacy rush method on a weekday and rejects an invented method", () => {
    expect(shippingSelectionError(RUSH_SHIPPING_METHOD, at("2026-12-04T12:00:00Z"))).toBeNull();
    expect(shippingSelectionError("Rush Shipping (3 Days)", at("2026-12-04T12:00:00Z"))).toBe("Please choose a shipping preference.");
  });
});

describe("curl processing rules", () => {
  it("does not apply perm timing to Standard or Wave unit", () => {
    expect(isPermedCurl("Standard")).toBe(false);
    expect(isPermedCurl("Wave unit")).toBe(false);
  });

  it("applies perm timing to non-standard permed curl selections", () => {
    expect(isPermedCurl("Extra straight")).toBe(true);
    expect(isPermedCurl("2.8 CM")).toBe(true);
    expect(isPermedCurl("0.4 CM")).toBe(true);
  });

  it("detects a permed curl in either order of a multi-system checkout", () => {
    expect(hasPermedCurl([{ curl: "Standard" }, { curl: "2.0 CM" }])).toBe(true);
    expect(hasPermedCurl([{ curl: "1.8 CM" }, { curl: "Wave unit" }])).toBe(true);
    expect(hasPermedCurl([{ curl: "Standard" }, { curl: "Wave unit" }])).toBe(false);
  });

  it("keeps the legacy stored method while displaying the revised rush label", () => {
    expect(RUSH_SHIPPING_METHOD).toBe("Rush Ship (3 Days) · $50");
    expect(shippingMethodLabel(RUSH_SHIPPING_METHOD)).toBe("Rush Shipping (3 Days)");
    expect(shippingMethodLabel(STANDARD_SHIPPING_METHOD)).toBe(STANDARD_SHIPPING_METHOD);
    expect(PERM_PROCESSING_MESSAGE).toBe("Note: Custom curl patterns add 4 days of processing for perming.");
    expect(RUSH_PERM_PROCESSING_MESSAGE).toBe("Rush shipping speeds up transit, but your curl pattern still adds 4 days of processing.");
  });
});
