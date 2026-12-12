import { siteConfig } from "../src/config/site";

const host = "hellotidy.in";
const siteUrl = `https://${host}`;
const keyLocation = `${siteUrl}/indexnow-key.txt`;
const maxUrls = 10_000;

const xmlEntities: Record<string, string> = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">" };

async function sitemapUrls(): Promise<string[]> {
  const response = await fetch(`${siteUrl}/sitemap.xml`, { redirect: "error" });
  if (!response.ok) throw new Error(`Sitemap returned HTTP ${response.status}`);
  const xml = await response.text();
  // This site's sitemap is a single urlset. Read only page loc elements.
  return Array.from(xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g), ([, loc]) =>
    loc.trim().replace(/&(amp|quot|apos|lt|gt);/g, (_, name: string) => xmlEntities[name]),
  );
}

function validatedUrl(value: string): string {
  const url = URL.parse(value);
  if (
    !url ||
    (url.protocol !== "https:" && url.protocol !== "http:") ||
    url.host !== host ||
    url.username ||
    url.password ||
    url.hash
  ) {
    throw new Error(`Expected a page URL on ${host}: ${value}`);
  }
  return url.href;
}

async function main(args: string[]) {
  if (args.length === 0 || (args.includes("--sitemap") && args.length !== 1)) {
    throw new Error("Usage: npx tsx scripts/indexnow.ts <url> [url...] or --sitemap");
  }
  const urls = args[0] === "--sitemap" ? await sitemapUrls() : args;
  const urlList = [...new Set(urls.map(validatedUrl))];
  if (urlList.length === 0) throw new Error("No URLs to submit");

  for (let offset = 0; offset < urlList.length; offset += maxUrls) {
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      redirect: "error",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host,
        key: siteConfig.indexNowKey,
        keyLocation,
        urlList: urlList.slice(offset, offset + maxUrls),
      }),
    });
    console.log(`IndexNow HTTP ${response.status}`);
    if (!response.ok) {
      process.exitCode = 1;
      return;
    }
  }
}

main(process.argv.slice(2)).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
