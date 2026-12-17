import type { MetadataRoute } from "next";
import { absoluteUrl, siteConfig } from "@/config/site";

const agents = [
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
];

export default function robots(): MetadataRoute.Robots {
  // Keep preview deployments out of search results.
  const isProductionDeploy = !process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production";
  if (!isProductionDeploy) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: agents.map((userAgent) => ({
      userAgent,
      allow: "/",
      disallow: ["/admin", "/api/", "/order/", "/unsubscribe/"],
    })),
    sitemap: absoluteUrl("/sitemap.xml"),
    host: siteConfig.url,
  };
}
