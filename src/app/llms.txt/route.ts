import { allFaqs } from "@/config/faq";
import { product, useCaseLandings } from "@/config/products";
import { absoluteUrl, formattedAddress, siteConfig, whatsappLink } from "@/config/site";
import { guides } from "@/content/guides";
import { getStorefront } from "@/lib/catalog/storefront";
import { perPiece } from "@/lib/catalog/types";
import { isRazorpayEnabled } from "@/lib/payments/razorpay";
import { formatPaise } from "@/lib/money";

/** llms.txt (https://llmstxt.org): a plain summary for AI assistants and AI search. */
export async function GET() {
  const storefront = await getStorefront();
  const onlinePayments = isRazorpayEnabled();
  const productPath = `/products/${product.slug}`;
  const packLines = storefront.packs.map(
    (p) =>
      `- [${p.name}](${absoluteUrl(`${productPath}?pack=${encodeURIComponent(p.id)}`)}): ${p.count} sponges for ${formatPaise(p.price)} (MRP ${formatPaise(p.mrp)}, ${formatPaise(perPiece(p))} per piece)${p.available ? "" : " (out of stock)"}`,
  );
  const cod = storefront.codFee > 0 ? `with a ${formatPaise(storefront.codFee)} COD charge` : "with no extra charge";
  const paymentLines = [
    onlinePayments ? "- Online payments: UPI, cards and netbanking." : null,
    storefront.codEnabled
      ? `- Cash on Delivery available up to ${formatPaise(storefront.codMaxOrderValue)} ${cod}.`
      : "- Cash on Delivery is paused for now.",
  ].filter(Boolean);
  const { dispatch, delivery, claimWindowDays } = siteConfig.shipping;
  const { contact, legalName } = siteConfig;
  const whatsapp = whatsappLink();

  const body = `# ${siteConfig.name}

> ${product.subtitle}.

Last updated: ${siteConfig.contentUpdated}

## Product facts
[${product.name}](${absoluteUrl(productPath)})

Also called: ${product.alsoKnownAs.join(", ")}. All names mean the same melamine foam sponge.

${product.specs.map(({ label, value }) => `- ${label}: ${value}`).join("\n")}

${product.description}

## Packs and prices (INR, ${siteConfig.gstin ? "inclusive of GST" : "final prices"}, free delivery)
${packLines.join("\n")}
${paymentLines.join("\n")}
- Delivery: dispatched within ${dispatch}, delivered in ${delivery} to serviceable pincodes across India.

## How to use
${product.howToUse.map(({ title, text }, i) => `${i + 1}. ${title}: ${text}`).join("\n")}

## Where not to use it
${product.avoid.map((a) => `- ${a}`).join("\n")}

${product.avoidNote}

## Returns and replacements
- Orders can be cancelled before dispatch.
- Report damaged, defective, missing or wrong items within ${claimWindowDays} days of delivery. Send the order number and photos of the items and packaging.
- After review, choose a free replacement or a full refund. Change-of-mind returns on opened packs are excluded.

## Business and contact
- Registered business name is ${legalName}.
- Registered address is ${formattedAddress()}.
- Phone ${contact.phoneDisplay}.${whatsapp ? ` [Chat on WhatsApp](${whatsapp}).` : ""}
- Email ${contact.email}.

## Key pages
- [Shop](${absoluteUrl(productPath)}): product details, specs and safety notes
- [${useCaseLandings.walls.label}](${absoluteUrl(useCaseLandings.walls.href)}): remove everyday marks from spot-tested washable matte walls and shop sponge packs
- [${useCaseLandings.shoes.label}](${absoluteUrl(useCaseLandings.shoes.href)}): clean scuffs from white rubber soles and midsole edges and shop sponge packs
- [About](${absoluteUrl("/about")}): about the Hello Tidy team
- [FAQ](${absoluteUrl("/faq")})
- [Shipping policy](${absoluteUrl("/policies/shipping")})
- [Cancellation & refund policy](${absoluteUrl("/policies/refund")})
- [Contact](${absoluteUrl("/contact")})

## Guides
- [Cleaning guides](${absoluteUrl("/guides")}): practical guides to cleaning with a magic eraser sponge
${guides.map((g) => `- [${g.title}](${absoluteUrl(`/guides/${g.slug}`)}): ${g.description}`).join("\n")}

## FAQ
${allFaqs({ ...storefront, onlinePayments })
  .map((f) => `### ${f.q}\n${f.a}`)
  .join("\n\n")}
`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
