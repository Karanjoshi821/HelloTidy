/**
 * Business details shown across the site, in policies and in structured data.
 *
 * Every value starting with "TODO" must be replaced before launch.
 * `npm run check:launch` lists the ones still left.
 */

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

const legalName = "Karan";
const phoneDisplay = "+91 83689 70330";
const phone = phoneDisplay.replace(/ /g, "");

export const siteConfig = {
  name: "Hello Tidy",
  /** Registered business name exactly as on your GST / PAN / bank account. */
  legalName,
  /** Brand line: general, so it fits every future product. */
  tagline: "Say hello to a tidier home.",
  shortDescription: "Magic cleaning sponges that erase tough stains with just water. Free delivery across India.",
  url: siteUrl,
  locale: "en_IN",
  themeColor: "#0f7a3c",

  contact: {
    /** Shown as-is on the site. */
    phoneDisplay,
    /** E.164 with a leading plus, used for tel: links. */
    phone,
    /** Digits only with country code (e.g. 919876543210), used for wa.me links. */
    whatsapp: phone.replace(/^\+/, ""),
    email: "support@hellotidy.in",
    hours: "Mon–Sat, 10:00 am – 7:00 pm",
    responseTime: "We reply within a few hours on working days.",
  },

  /** Registered / pickup address. Required on the Contact page by the E-Commerce Rules, 2020. */
  address: {
    line1: "B-47, Business Park, Sector 62",
    city: "Noida",
    state: "Uttar Pradesh",
    pincode: "201309",
    country: "India",
    countryCode: "IN",
  },

  /** Required by Consumer Protection (E-Commerce) Rules, 2020. */
  grievanceOfficer: {
    name: legalName,
    designation: "Grievance Officer",
    email: "support@hellotidy.in",
    phone: phoneDisplay,
  },

  /** Leave empty until registered; it is hidden when empty. */
  gstin: "",

  social: {
    instagram: "",
    facebook: "",
    youtube: "",
  },

  shipping: {
    dispatch: "24–48 hours",
    delivery: "3–7 working days",
    /** The same range as numbers, for the "arrives between" dates on the product page. Keep both in step. */
    deliveryDays: { min: 3, max: 7 },
    /** Days after delivery to report a damaged, defective or wrong item. */
    claimWindowDays: 7,
    refundDays: "5–7 working days",
  },

  /** Date the policy pages were last reviewed. Update when you change them. */
  policiesUpdated: "2026-12-15",
  /** Date the storefront content was last updated. */
  contentUpdated: "2026-12-15",
  indexNowKey: "1ae1c5015d04e220eceb574915d62996",
} as const;

export type SiteConfig = typeof siteConfig;

export function isPlaceholder(value: string | undefined | null): boolean {
  return !value || value.startsWith("TODO");
}

export function absoluteUrl(path = "/"): string {
  return `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
}

export function whatsappLink(message?: string): string | null {
  if (isPlaceholder(siteConfig.contact.whatsapp)) return null;
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${siteConfig.contact.whatsapp}${text}`;
}

export function formattedAddress(): string {
  const a = siteConfig.address;
  return [a.line1, `${a.city}, ${a.state} ${a.pincode}`, a.country].join(", ");
}
