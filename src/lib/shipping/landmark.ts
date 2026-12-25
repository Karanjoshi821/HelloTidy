/** How customers start a landmark that already says where it is: "Near …", "Opp. …", "Behind …". */
const SAYS_WHERE =
  /^(near(by)?|nr|opp(osite)?|behind|back ?side|besides?|next to|close to|adjacent|above|below|inside|in ?front)\b/i;

/**
 * The landmark as it goes to every courier account (Shiprocket, Shipyaari).
 * A bare name gets "Near", so nobody takes it for the address itself; one that
 * already says where it is stays as typed, or labels read "Near Near …".
 */
export function courierLandmark(landmark: string | null): string | null {
  if (!landmark) return null;
  return SAYS_WHERE.test(landmark) ? landmark : `Near ${landmark}`;
}
