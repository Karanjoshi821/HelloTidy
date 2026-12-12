import { siteConfig } from "@/config/site";

export function GET() {
  return new Response(siteConfig.indexNowKey, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
