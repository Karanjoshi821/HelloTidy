import Image from "next/image";
import {
  BuyButtons,
  PackOptions,
  PackSelectionProvider,
  PriceBlock,
  StickyBuyBar,
} from "@/components/product/pack-picker";
import { ForestDecor, forestBand } from "@/components/ui/forest-band";
import { Section } from "@/components/ui/layout";
import { product } from "@/config/products";
import type { Storefront } from "@/lib/catalog/types";
import { isRazorpayEnabled } from "@/lib/payments/razorpay";

export function PackSection({ codEnabled }: Pick<Storefront, "codEnabled">) {
  const onlinePayments = isRazorpayEnabled();

  return (
    <Section id="packs" className={forestBand}>
      <ForestDecor />
      <PackSelectionProvider>
        <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="mb-2 text-sm font-semibold tracking-wide text-mint uppercase">Choose your pack</p>
            <h2 className="text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">
              Stock up and save more per sponge
            </h2>
            <p className="mt-3 text-lg text-white/70">
              Every pack ships free.
              {onlinePayments && codEnabled
                ? " Pay online, or choose Cash on Delivery."
                : onlinePayments
                  ? " Pay securely online with UPI, card or netbanking."
                  : codEnabled
                    ? " Cash on Delivery available."
                    : ""}
            </p>
            <div className="relative mx-auto mt-8 hidden max-w-sm lg:block">
              <div className="absolute inset-8 rounded-full bg-brand/40 blur-3xl" aria-hidden="true" />
              <Image
                src={product.cutout.src}
                alt="A stack of Hello Tidy magic cleaning sponges"
                width={product.cutout.width}
                height={product.cutout.height}
                sizes="384px"
                className="relative w-full"
              />
            </div>
          </div>
          <div className="rounded-3xl bg-white p-5 text-ink sm:p-8">
            <PriceBlock />
            <div className="my-6">
              <PackOptions />
            </div>
            <BuyButtons id="packs-buy" />
          </div>
        </div>
        <StickyBuyBar showAfterId="hero-cta" hideWhileVisibleId="packs-buy" />
      </PackSelectionProvider>
    </Section>
  );
}
