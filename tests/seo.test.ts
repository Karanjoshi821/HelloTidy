import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as getIndexNowKey } from "@/app/indexnow-key.txt/route";
import { GET as getLlmsTxt } from "@/app/llms.txt/route";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { product, spongeSize } from "@/config/products";
import { absoluteUrl, siteConfig } from "@/config/site";
import { guides } from "@/content/guides";
import { policies } from "@/content/policies";
import type { Storefront } from "@/lib/catalog/types";
import { getStorefront } from "@/lib/catalog/storefront";
import { isRazorpayEnabled } from "@/lib/payments/razorpay";
import { articleJsonLd, breadcrumbJsonLd, organizationJsonLd, productJsonLd } from "@/lib/seo";

vi.mock("@/lib/catalog/storefront", () => ({ getStorefront: vi.fn() }));
vi.mock("@/lib/payments/razorpay", () => ({ isRazorpayEnabled: vi.fn() }));

const storefront: Storefront = {
  packs: [
    {
      id: "test-pack",
      sku: "TEST",
      name: "Test pack",
      count: 10,
      price: 34900,
      mrp: 49900,
      badge: null,
      blurb: "",
      available: false,
    },
  ],
  defaultPackId: null,
  codEnabled: true,
  codFee: 3900,
  codMaxOrderValue: 100000,
};

describe("breadcrumbJsonLd", () => {
  it("names every item and includes its absolute URL and one-based position", () => {
    const guidePath = "/guides/how-to-remove-crayon-from-walls";

    expect(
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Guides", path: "/guides" },
        { name: "Remove crayon, pencil & pen from walls", path: guidePath },
      ]),
    ).toEqual({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${siteConfig.url}/` },
        { "@type": "ListItem", position: 2, name: "Guides", item: `${siteConfig.url}/guides` },
        {
          "@type": "ListItem",
          position: 3,
          name: "Remove crayon, pencil & pen from walls",
          item: `${siteConfig.url}${guidePath}`,
        },
      ],
    });
  });

  it("rejects a blank breadcrumb name", () => {
    expect(() => breadcrumbJsonLd([{ name: " ", path: "/guides" }])).toThrow("Missing breadcrumb name for /guides");
  });
});

describe("robots", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("opens production crawling, including checkout, with private paths closed for every crawler", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    const output = robots();
    expect(output.sitemap).toBe(absoluteUrl("/sitemap.xml"));
    expect(output.rules).toEqual(
      [
        "*",
        "OAI-SearchBot",
        "ChatGPT-User",
        "GPTBot",
        "PerplexityBot",
        "Perplexity-User",
        "ClaudeBot",
        "Claude-SearchBot",
        "Claude-User",
        "Google-Extended",
        "Bingbot",
        "Applebot-Extended",
      ].map((userAgent) => ({ userAgent, allow: "/", disallow: ["/admin", "/api/", "/order/", "/unsubscribe/"] })),
    );
  });

  it("keeps previews closed", () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(robots()).toEqual({ rules: { userAgent: "*", disallow: "/" } });
  });
});

const cleaningGuidePaths = [
  "/guides/how-to-clean-switch-board",
  "/guides/how-to-clean-bathroom-tiles",
  "/guides/how-to-remove-stains-from-walls",
  "/guides/how-to-clean-white-shoes",
  "/guides/how-to-remove-hard-water-stains",
  "/guides/what-is-a-magic-eraser",
  "/guides/magic-eraser-vs-scrub-sponge",
  "/guides/how-to-clean-greasy-kitchen-tiles",
  "/guides/is-magic-eraser-safe",
  "/guides/how-to-clean-stainless-steel-sink",
  "/guides/magic-eraser-on-car",
  "/guides/magic-eraser-on-glass",
  "/guides/how-long-does-a-magic-eraser-last",
  "/guides/how-to-clean-fridge",
];
const retiredGuidePath = "/guides/clean-switchboards-tiles-kitchen-grime";

describe("sitemap", () => {
  it("uses the appropriate content dates and omits unknown dates", () => {
    const dates = new Map(sitemap().map(({ url, lastModified }) => [url, lastModified]));
    for (const path of ["/", "/faq", "/about", "/guides", `/products/${product.slug}`]) {
      expect(dates.get(absoluteUrl(path))).toBe(siteConfig.contentUpdated);
    }
    for (const guide of guides) {
      expect(dates.get(absoluteUrl(`/guides/${guide.slug}`))).toBe(guide.updated);
    }
    for (const path of cleaningGuidePaths) {
      expect(dates.get(absoluteUrl(path))).toBe("2026-12-12");
    }
    expect(dates.has(absoluteUrl(retiredGuidePath))).toBe(false);
    for (const policy of policies) {
      expect(dates.get(absoluteUrl(`/policies/${policy.slug}`))).toBe(siteConfig.policiesUpdated);
    }
    for (const path of ["/contact", "/track"]) {
      expect(dates.has(absoluteUrl(path))).toBe(true);
      expect(dates.get(absoluteUrl(path))).toBeUndefined();
    }
  });
});

describe("llms.txt", () => {
  beforeEach(() => {
    vi.mocked(getStorefront).mockResolvedValue(storefront);
    vi.mocked(isRazorpayEnabled).mockReturnValue(false);
  });

  it("serves dated product facts, live packs, care instructions, policy facts, and guide links as cacheable text", async () => {
    const response = await getLlmsTxt();
    const body = await response.text();
    expect(response.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    expect(response.headers.get("cache-control")).toBe("public, max-age=3600");
    for (const expected of [
      `Last updated: ${siteConfig.contentUpdated}`,
      "Material: Melamine foam",
      spongeSize,
      "Colour: White",
      `[Test pack](${absoluteUrl(`/products/${product.slug}?pack=test-pack`)}): 10 sponges for ₹349 (MRP ₹499, ₹34.90 per piece) (out of stock)`,
      `within ${siteConfig.shipping.claimWindowDays} days of delivery`,
      "to serviceable pincodes across India",
      "Cash on Delivery available up to ₹1,000 with a ₹39 COD charge.",
      "Registered business name is Karan.",
      "B-47, Business Park, Sector 62, Noida, Uttar Pradesh 201309, India",
      "Phone +91 83689 70330. [Chat on WhatsApp](https://wa.me/918368970330).",
      absoluteUrl("/about"),
      absoluteUrl("/guides"),
      ...cleaningGuidePaths.map(absoluteUrl),
      ...product.howToUse.map(({ title, text }, i) => `${i + 1}. ${title}: ${text}`),
      ...product.avoid,
      ...guides.map((guide) => `[${guide.title}](${absoluteUrl(`/guides/${guide.slug}`)}): ${guide.description}`),
    ]) {
      expect(body).toContain(expected);
    }
    expect(body).not.toContain(absoluteUrl(retiredGuidePath));
    expect(body).not.toMatch(/online payments|pay online/i);
  });

  it("lists both use-case landing pages in the sitemap and llms.txt Key pages", async () => {
    const body = await (await getLlmsTxt()).text();
    const keyPages = body.split("## Key pages\n")[1]?.split("\n## ")[0];
    for (const [path, label] of [
      ["/magic-eraser-for-walls", "Magic eraser for walls"],
      ["/white-shoe-cleaner-sponge", "White shoe cleaner sponge"],
    ]) {
      const url = absoluteUrl(path);
      expect(sitemap()).toContainEqual(expect.objectContaining({ url, lastModified: siteConfig.contentUpdated }));
      expect(keyPages).toContain(`- [${label}](${url}): `);
    }
  });

  it("respects the two payment switches independently, including in the FAQ", async () => {
    vi.mocked(getStorefront).mockResolvedValue({ ...storefront, codEnabled: false });
    const paused = await (await getLlmsTxt()).text();
    expect(paused).toContain("Cash on Delivery is paused");
    expect(paused).not.toMatch(/online payments|pay online|Cash on Delivery available up to/i);

    vi.mocked(isRazorpayEnabled).mockReturnValue(true);
    const online = await (await getLlmsTxt()).text();
    expect(online).toContain("Online payments: UPI, cards and netbanking.");
    expect(online).toContain("Cash on Delivery is paused");
  });
});

it("serves the configured IndexNow verification key as plain text", async () => {
  const response = getIndexNowKey();
  expect(response.headers.get("content-type")).toBe("text/plain; charset=utf-8");
  expect(await response.text()).toMatch(/^[0-9a-f]{32}$/);
  expect(await getIndexNowKey().text()).toBe(siteConfig.indexNowKey);
});

it("uses one Organization identity for product and article structured data", () => {
  const id = absoluteUrl("/#organization");
  expect(organizationJsonLd()).toMatchObject({
    "@type": "Organization",
    "@id": id,
    name: siteConfig.name,
    legalName: "Karan",
    url: siteConfig.url,
    logo: absoluteUrl("/brand/hello-tidy-logo.png"),
    email: siteConfig.contact.email,
    telephone: "+918368970330",
    contactPoint: { telephone: "+918368970330" },
    address: {
      "@type": "PostalAddress",
      streetAddress: "B-47, Business Park, Sector 62",
      addressLocality: "Noida",
      addressRegion: "Uttar Pradesh",
      postalCode: "201309",
      addressCountry: "IN",
    },
  });
  expect(productJsonLd(storefront, [])).toMatchObject({
    brand: { "@id": id },
    offers: { offers: [{ seller: { "@id": id } }] },
  });
  for (const guide of guides) {
    const path = `/guides/${guide.slug}`;
    expect(
      articleJsonLd({
        title: guide.title,
        description: guide.description,
        path,
        datePublished: guide.published,
        dateModified: guide.updated,
        image: guide.cover.src,
      }),
    ).toMatchObject({
      "@type": "Article",
      headline: guide.title,
      description: guide.description,
      image: [absoluteUrl(guide.cover.src)],
      datePublished: guide.published,
      dateModified: guide.updated,
      author: { "@type": "Organization", "@id": id, name: siteConfig.name },
      publisher: { "@id": id },
      mainEntityOfPage: absoluteUrl(path),
    });
  }
});
