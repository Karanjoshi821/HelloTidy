import type { OrderWithItems } from "../notify/types";

/**
 * What a packed order measures and weighs. Pure, and shared by every courier
 * account (Shiprocket, Shipyaari), so they always declare the same parcel.
 */

/**
 * Packed box sizes. Couriers charge for the higher of the weight and the
 * volumetric weight (length x breadth x height / 5000), so the Mega Pack's
 * bigger box is declared: 1.36 kg by volume, which is the 1.5 kg slab.
 */
export const SHIPPING_BOX_CM = { length: 20, breadth: 15, height: 8 } as const;
export const MEGA_BOX_CM = { length: 20, breadth: 20, height: 17 } as const;
const MEGA_PACK_ID = "pack-50";
/** Used when a pack's weight isn't known. */
const FALLBACK_PACK_GRAMS = 500;

type Items = OrderWithItems["items"];
type Size = { length: number; breadth: number; height: number };

/** The box one pack goes in. */
export function packBox(packId: string): Size {
  return packId === MEGA_PACK_ID ? MEGA_BOX_CM : SHIPPING_BOX_CM;
}

/** Mega Packs stack in one parcel, with any smaller packs in a standard box on top. */
export function parcelSize(items: Items): Size {
  const megas = items.reduce((n, i) => (i.packId === MEGA_PACK_ID ? n + i.qty : n), 0);
  if (!megas) return SHIPPING_BOX_CM;
  const others = items.some((i) => i.packId !== MEGA_PACK_ID);
  return { ...MEGA_BOX_CM, height: MEGA_BOX_CM.height * megas + (others ? SHIPPING_BOX_CM.height : 0) };
}

/** Grams to the kilograms couriers take: two decimals, at least 0.1. */
function toKg(grams: number): number {
  return Math.max(0.1, Math.round(grams / 10) / 100);
}

export function packWeightKg(packId: string, weightGramsByPack: Map<string, number>): number {
  return toKg(weightGramsByPack.get(packId) ?? FALLBACK_PACK_GRAMS);
}

export function parcelWeightKg(items: Items, weightGramsByPack: Map<string, number>): number {
  return toKg(items.reduce((sum, i) => sum + (weightGramsByPack.get(i.packId) ?? FALLBACK_PACK_GRAMS) * i.qty, 0));
}
