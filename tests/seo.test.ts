import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site";
import { breadcrumbJsonLd } from "@/lib/seo";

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
