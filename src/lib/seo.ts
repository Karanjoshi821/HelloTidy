import { commerce, product } from "@/config/products";
import { absoluteUrl, isPlaceholder, siteConfig } from "@/config/site";
import type { Faq } from "@/config/faq";
import type { Review } from "@/config/reviews";
import type { VideoReview } from "@/config/video-reviews";
import type { Pack, Storefront } from "./catalog/types";

const organizationId = absoluteUrl("/#organization");
const rupees = (paise: number) => (paise / 100).toFixed(2);

/** schema.org builders. Only facts that are true and visible on the page go in here. */

export function organizationJsonLd() {
  const { address, contact, social } = siteConfig;
  const sameAs = Object.values(social).filter((url) => !isPlaceholder(url) && /^https?:\/\//i.test(url));
  const postalAddress = Object.fromEntries(
    Object.entries({
      streetAddress: address.line1,
      addressLocality: address.city,
      addressRegion: address.state,
      postalCode: address.pincode,
      addressCountry: address.countryCode,
    }).filter(([, value]) => !isPlaceholder(value)),
  );
  const support = {
    ...(isPlaceholder(contact.email) ? {} : { email: contact.email }),
    ...(isPlaceholder(contact.phone) ? {} : { telephone: contact.phone }),
  };
  const org: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": organizationId,
    name: siteConfig.name,
    url: siteConfig.url,
    logo: absoluteUrl("/brand/hello-tidy-logo.png"),
    ...support,
  };
  if (!isPlaceholder(siteConfig.legalName)) org.legalName = siteConfig.legalName;
  if (sameAs.length) org.sameAs = sameAs;
  if (Object.keys(postalAddress).length) org.address = { "@type": "PostalAddress", ...postalAddress };
  if (Object.keys(support).length) {
    org.contactPoint = {
      "@type": "ContactPoint",
      contactType: "customer support",
      areaServed: "IN",
      availableLanguage: ["en", "hi"],
      ...support,
    };
  }
  return org;
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absoluteUrl("/#website"),
    name: siteConfig.name,
    url: siteConfig.url,
    inLanguage: "en-IN",
    publisher: { "@id": organizationId },
  };
}

function offerFor(pack: Pack) {
  return {
    "@type": "Offer",
    name: `${pack.name} (${pack.count} sponges)`,
    sku: pack.sku,
    price: rupees(pack.price),
    priceCurrency: commerce.currency,
    availability: pack.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    itemCondition: "https://schema.org/NewCondition",
    url: absoluteUrl(`/products/${product.slug}?pack=${pack.id}`),
    seller: { "@id": organizationId },
    shippingDetails: {
      "@type": "OfferShippingDetails",
      shippingRate: { "@type": "MonetaryAmount", value: "0", currency: commerce.currency },
      shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
      deliveryTime: {
        "@type": "ShippingDeliveryTime",
        handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 2, unitCode: "DAY" },
        transitTime: { "@type": "QuantitativeValue", minValue: 3, maxValue: 7, unitCode: "DAY" },
      },
    },
    // No change-of-mind returns (policies/refund); damaged or wrong items are replaced or refunded,
    // which isn't a return. Must match Merchant Center's return setting.
    hasMerchantReturnPolicy: {
      "@type": "MerchantReturnPolicy",
      applicableCountry: "IN",
      returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
      merchantReturnLink: absoluteUrl("/policies/refund"),
    },
  };
}

export function productJsonLd(storefront: Storefront, reviews: Review[]) {
  const { packs } = storefront;
  const prices = packs.map((p) => p.price);
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    alternateName: [...product.alsoKnownAs],
    description: product.description,
    category: product.category,
    brand: { "@type": "Organization", "@id": organizationId, name: siteConfig.name },
    material: "Melamine foam",
    image: product.images.length
      ? product.images.map((img) => absoluteUrl(img.src))
      : [absoluteUrl("/opengraph-image")],
    url: absoluteUrl(`/products/${product.slug}`),
  };
  // No packs listed: no offer at all (an empty AggregateOffer is invalid).
  if (packs.length) {
    data.offers = {
      "@type": "AggregateOffer",
      priceCurrency: commerce.currency,
      lowPrice: rupees(Math.min(...prices)),
      highPrice: rupees(Math.max(...prices)),
      offerCount: packs.length,
      offers: packs.map(offerFor),
    };
  }

  // Only real, published reviews. Never add ratings without them.
  if (reviews.length) {
    const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
    data.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: avg.toFixed(1),
      reviewCount: reviews.length,
    };
    data.review = reviews.slice(0, 10).map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.name },
      datePublished: r.date,
      reviewBody: r.text,
      reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5 },
    }));
  }
  return data;
}

/** A customer clip as a VideoObject. Only for clips the customer agreed to share. */
export function videoJsonLd(video: VideoReview) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: video.title,
    description: `${video.title}. A customer video of the ${product.name}, used with water only.`,
    thumbnailUrl: [absoluteUrl(video.poster)],
    uploadDate: video.uploadDate,
    duration: `PT${Math.round(video.duration)}S`,
    contentUrl: absoluteUrl(video.src),
    publisher: { "@id": organizationId },
  };
}

export function faqJsonLd(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(({ name, path }, i) => {
      const label = name.trim();
      if (!label) throw new Error(`Missing breadcrumb name for ${path}`);
      return {
        "@type": "ListItem",
        position: i + 1,
        name: label,
        item: new URL(path, siteConfig.url).href,
      };
    }),
  };
}

export function articleJsonLd(input: {
  title: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified: string;
  /** Cover photo path, e.g. /images/uses/walls.webp */
  image: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.title,
    description: input.description,
    mainEntityOfPage: absoluteUrl(input.path),
    image: [absoluteUrl(input.image)],
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    author: { "@type": "Organization", "@id": organizationId, name: siteConfig.name, url: siteConfig.url },
    publisher: { "@id": organizationId },
  };
}
