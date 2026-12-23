import { perPiece, type Pack } from "@/lib/catalog/types";
import { formatPaise } from "@/lib/money";
import { spongeSize } from "./products";
import { siteConfig } from "./site";

export type Faq = { q: string; a: string };

export const productFaqs: Faq[] = [
  {
    q: "How does a magic eraser sponge work?",
    a: "It is made of melamine foam, which has a micro-fine, hard structure. When wet, it acts like a very soft eraser and lifts stains off the surface by gentle abrasion. That is why it works with just water.",
  },
  {
    q: "Do I need soap or any cleaning liquid?",
    a: "No. Clean water is enough for most stains. For very oily grime you can add a drop of dish soap, but it is usually not needed.",
  },
  {
    q: "Will it remove paint from my walls?",
    a: "It is safe on most washable, matte wall paints, but any abrasive can dull or lift soft or glossy paint. Always rub a small hidden spot first and use light pressure.",
  },
  {
    q: "What size is the sponge?",
    a: `Each sponge measures ${spongeSize}. You can cut it into smaller pieces for corners and grooves.`,
  },
  {
    q: "Is a magic eraser the same as a melamine sponge?",
    a: "Yes. Magic eraser and magic sponge are common names for a melamine foam cleaning sponge. The fine foam lifts marks with water and light pressure.",
  },
  {
    q: "Is it the same as a Mr. Clean Magic Eraser?",
    a: "It is the same kind of product. Mr. Clean Magic Eraser is a brand of melamine foam sponge, and the Hello Tidy sponge is plain melamine foam too, so you use it the same way: wet it, rub lightly and wipe. Hello Tidy is a separate brand and is not connected with Mr. Clean.",
  },
  {
    q: "How many uses do I get from one sponge?",
    a: "It depends on the job. The foam wears down like a pencil eraser. A few small marks use less foam than a big cleaning job, and rough surfaces wear it down faster. Rinse and reuse it while it still holds together.",
  },
  {
    q: "Where should I not use it?",
    a: "Never on skin. Avoid car paint, glossy or polished finishes, non-stick pans, screens, spectacles, polished wood and high-gloss steel.",
  },
  {
    q: "Is it safe around children?",
    a: "Use it for cleaning only and store it out of reach of children and pets. It is not a toy and must not be chewed or swallowed.",
  },
];

/**
 * "How much does a magic sponge cost?", quoted from the live packs so the
 * answer never shows an old price. Null when no pack is on sale.
 */
export function priceFaq(packs: Pack[]): Faq | null {
  const onSale = packs.filter((p) => p.available).sort((a, b) => a.count - b.count);
  const small = onSale[0];
  const big = onSale[onSale.length - 1];
  if (!small || !big) return null;
  const each = (p: Pack) => formatPaise(perPiece(p));
  const a =
    small === big
      ? `The ${small.name} has ${small.count} sponges for ${formatPaise(small.price)}, about ${each(small)} per sponge. Delivery is free across India.`
      : `It depends on the pack. The ${small.count}-sponge ${small.name} costs ${formatPaise(small.price)}, about ${each(small)} per sponge, and the ${big.count}-sponge ${big.name} costs ${formatPaise(big.price)}, about ${each(big)} per sponge. Bigger packs cost less per sponge, and delivery is free across India.`;
  return { q: "How much does a magic sponge cost in India?", a };
}

/** Live settings the order FAQs quote: COD fee and limit (paise) from the database, and whether online payment is on. */
export type OrderFaqSettings = {
  codFee: number;
  codMaxOrderValue: number;
  onlinePayments: boolean;
  /** False while Cash on Delivery is switched off in admin settings. */
  codEnabled: boolean;
};

/** Order FAQs quote the live COD settings, and only offer online payment when Razorpay is set up. */
export const orderFaqs = (cod: OrderFaqSettings): Faq[] => [
  {
    q: "Is Cash on Delivery available?",
    a: !cod.codEnabled
      ? `Not right now. We've paused Cash on Delivery for the moment.${
          cod.onlinePayments ? " You can pay online with UPI, card or netbanking." : ""
        } Every order still ships free.`
      : `Yes. COD is available across India on orders up to ${formatPaise(cod.codMaxOrderValue)}, ${
          cod.codFee > 0 ? `with a ${formatPaise(cod.codFee)} COD charge.` : "with no extra charge."
        }${
          !cod.onlinePayments
            ? ""
            : cod.codFee > 0
              ? " Pay online with UPI, card or netbanking and skip the charge."
              : " You can also pay online with UPI, card or netbanking."
        }`,
  },
  {
    q: "How much is delivery?",
    a: "Delivery is free on every order. No minimum order value.",
  },
  {
    q: "When will my order arrive?",
    a: `We dispatch within ${siteConfig.shipping.dispatch}. Delivery usually takes ${siteConfig.shipping.delivery}, depending on your pincode.`,
  },
  {
    q: "What if my order arrives damaged?",
    a: `Tell us within ${siteConfig.shipping.claimWindowDays} days of delivery with a photo and we will send a free replacement or a full refund, your choice.`,
  },
  {
    q: "Can I cancel my order?",
    a: "Yes, any time before it is dispatched. Message us on WhatsApp or use the contact page with your order number.",
  },
  {
    q: "How do I track my order?",
    a: "Use the Track Order page with your order number and phone number. Once dispatched, you will also see the courier tracking link there.",
  },
];

export const allFaqs = (cod: OrderFaqSettings): Faq[] => [...productFaqs, ...orderFaqs(cod)];
