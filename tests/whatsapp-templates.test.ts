import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site";
import { shippedText, waLink } from "@/lib/whatsapp-templates";

const order = {
  orderNumber: "HT-TEST01",
  customerName: "Asha Rao",
  phone: "9876543210",
  total: 34900,
  city: "Pune",
  courierName: "Shadowfax",
  awbCode: "SF123",
  trackingUrl: "https://tracker.shadowfax.in/",
  paymentMethod: "prepaid",
};

describe("shippedText", () => {
  it("lays the message out in blank-line separated sections", () => {
    const text = shippedText(order, "https://hellotidy.in/track", [{ name: "Starter Pack", packCount: 10, qty: 1 }]);
    expect(text.startsWith("*Hello Tidy* ✨\n\nHi Asha! 👋\n\n")).toBe(true);
    expect(text).toContain(
      "📦 *Order:* HT-TEST01\n🧽 *Item:* Starter Pack (10 sponges)\n🏷️ *Courier:* Shadowfax\n🔢 *AWB:* SF123",
    );
    expect(text).toContain("✅ *Payment:* Already paid, nothing to pay at the door");
    expect(text).toContain("📍 *Track it here:*\nhttps://tracker.shadowfax.in/");
    expect(text).toContain("\n\n━━━━━━━━━━━━━━\n\n💡 *How to use*");
    expect(text.endsWith(`Team Hello Tidy\n${new URL(siteConfig.url).host}`)).toBe(true);
    expect(text).not.toMatch(/\n{3}/);
  });

  it("asks COD customers to keep the amount ready, and falls back to the track page", () => {
    const text = shippedText(
      { ...order, paymentMethod: "cod", trackingUrl: null, awbCode: null },
      "https://hellotidy.in/track",
      [{ name: "Home Pack", packCount: 25, qty: 2 }],
    );
    expect(text).toContain("Cash on Delivery, please keep ₹349 ready");
    expect(text).toContain("🧽 *Item:* Home Pack (50 sponges) × 2");
    expect(text).toContain("https://hellotidy.in/track");
    expect(text).not.toContain("AWB");
  });

  it("keeps line breaks in the wa.me link", () => {
    expect(waLink("9876543210", "a\n\nb")).toBe("https://wa.me/919876543210?text=a%0A%0Ab");
  });
});
