import type { OrderWithItems } from "../notify/types";
import { paiseToRupees } from "../money";
import { courierLandmark } from "./landmark";
import { packBox, packWeightKg, parcelSize, parcelWeightKg } from "./parcel";

/**
 * Builds Shipyaari's draft order body from one of our orders.
 * Pure, so it can be tested without the network.
 *
 * Money: Shipyaari doesn't add anything up, so `invoiceValue` (and, for COD,
 * the cash to collect) is our `order.total`, sent as it is.
 */

export type ShipyaariPickup = { name: string; phone: string; address: string; pincode: string };

/**
 * The order id for the next draft. Shipyaari refuses an id it has seen before,
 * even one that was cancelled, so a re-send gets a number: HT-ABC123, HT-ABC123-2, …
 */
export function nextShipyaariRef(orderNumber: string, lastRef: string | null): string {
  if (!lastRef) return orderNumber;
  const last = Number(lastRef.slice(orderNumber.length + 1)) || 1;
  return `${orderNumber}-${last + 1}`;
}

export function shipyaariDraftPayload(
  order: OrderWithItems,
  opts: { ref: string; pickup: ShipyaariPickup; weightGramsByPack: Map<string, number>; brandName: string },
) {
  const cod = order.paymentMethod === "cod";
  const total = paiseToRupees(order.total);
  const address = [
    order.address1,
    order.address2,
    courierLandmark(order.landmark),
    order.city,
    `${order.state} ${order.pincode}`,
  ];

  return {
    orderId: opts.ref,
    orderType: "B2C",
    transit: "FORWARD",
    brandName: opts.brandName,
    pickupDetails: {
      addressType: "warehouse",
      fullAddress: opts.pickup.address,
      pincode: Number(opts.pickup.pincode),
      contact: { name: opts.pickup.name, mobileNo: Number(opts.pickup.phone) },
    },
    deliveryDetails: {
      fullAddress: address.filter(Boolean).join(", "),
      pincode: Number(order.pincode),
      contact: { name: order.customerName.trim().replace(/\s+/g, " "), mobileNo: Number(order.phone) },
    },
    boxInfo: [
      {
        name: "Box 1",
        qty: 1,
        weightUnit: "kg",
        deadWeight: parcelWeightKg(order.items, opts.weightGramsByPack),
        measureUnit: "cm",
        ...parcelSize(order.items),
        discount: paiseToRupees(order.discount),
        products: order.items.map((i) => ({
          name: `${i.name} (${i.packCount} sponges)`,
          sku: i.sku,
          qty: i.qty,
          unitPrice: paiseToRupees(i.unitPrice),
          discount: 0,
          unitTax: 0,
          sellingPrice: paiseToRupees(i.unitPrice),
          totalDiscount: 0,
          totalPrice: paiseToRupees(i.unitPrice * i.qty),
          weightUnit: "kg",
          deadWeight: packWeightKg(i.packId, opts.weightGramsByPack),
          measureUnit: "cm",
          ...packBox(i.packId),
        })),
        codInfo: { isCod: cod, collectableAmount: cod ? total : 0, invoiceValue: total },
        podInfo: { isPod: false },
        insurance: false,
      },
    ],
    // Whole rupees only.
    shippingCharges: Math.round(paiseToRupees(order.shippingFee)),
    transactionCharges: Math.round(paiseToRupees(order.codFee)),
  };
}

export type ShipyaariDraft = ReturnType<typeof shipyaariDraftPayload>;
