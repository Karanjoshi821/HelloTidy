import type { Metadata } from "next";
import Link from "next/link";
import { Check, HandCoins, RefreshCcw, Truck } from "lucide-react";
import { orderFaqs, priceFaq, productFaqs } from "@/config/faq";
import { product, spongeSize, useCaseLandings } from "@/config/products";
import { displayedReviews, genuineReviews } from "@/config/reviews";
import { displayedVideoReviews, publishedVideoReviews } from "@/config/video-reviews";
import { VideoReviewsSection } from "@/components/video-reviews";
import { siteConfig } from "@/config/site";
import { BeforeAfter } from "@/components/before-after";
import { DeliveryCheck } from "@/components/product/delivery-check";
import { BuyingGuide, OrderSteps } from "@/components/product/buying-guide";
import { ProductGallery } from "@/components/product/gallery";
import {
  BuyButtons,
  PackOptions,
  PackSelectionProvider,
  PackUpgradeNudge,
  PriceBlock,
  QtyStepper,
  SelectedOrderSummary,
  StickyBuyBar,
  ViewContentEvent,
} from "@/components/product/pack-picker";
import {
  AvoidList,
  CompareTable,
  FaqList,
  FinalCta,
  HowItWorks,
  PackGuideTable,
  SpecsTable,
  TrustStrip,
  UseCases,
} from "@/components/product/sections";
import { RatingInline, ReviewHighlight, ReviewsSection } from "@/components/reviews";
import { JsonLd } from "@/components/seo/json-ld";
import { Container, Section, SectionHeading } from "@/components/ui/layout";
import { getStorefront } from "@/lib/catalog/storefront";
import { lowestPerPiece, lowestPrice, packSizesLabel } from "@/lib/catalog/types";
import { formatPaise } from "@/lib/money";
import { isRazorpayEnabled } from "@/lib/payments/razorpay";
import { breadcrumbJsonLd, faqJsonLd, productJsonLd, videoJsonLd } from "@/lib/seo";

const pageTitle = "Magic Eraser Sponge";

/**
 * The folder name must equal product.slug in src/config/products.ts
 * (a test checks this), so every link to the product resolves.
 * Title, description and prices come from the live catalogue, so they never
 * advertise a pack size or price the store doesn't have.
 */
export async function generateMetadata(): Promise<Metadata> {
  const storefront = await getStorefront();
  const sizes = packSizesLabel(storefront);
  const from = lowestPrice(storefront);
  const title = sizes ? `${pageTitle}: Packs of ${sizes}` : pageTitle;
  const description = `Magic eraser sponge, also called a magic sponge or melamine sponge, that lifts crayon, scuffs and grime with just water.${from !== null ? ` Packs from ${formatPaise(from)},` : ""} free delivery across India.${storefront.codEnabled ? " COD available." : ""}`;
  return {
    title,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: { type: "website", url: `/products/${product.slug}`, title, description },
    twitter: { title, description },
  };
}

export default async function ProductPage() {
  const onlinePayments = isRazorpayEnabled();
  const storefront = await getStorefront();
  const each = lowestPerPiece(storefront);
  const price = priceFaq(storefront.packs);
  const faqs = [...productFaqs, ...(price ? [price] : []), ...orderFaqs({ ...storefront, onlinePayments })];
  const codCharge = storefront.codFee > 0 ? ` (+${formatPaise(storefront.codFee)} COD charge)` : "";

  return (
    <>
      <PackSelectionProvider>
        <Container className="pt-6 pb-12 sm:pt-8">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/" className="hover:text-ink">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-ink" aria-current="page">
                {pageTitle}
              </li>
            </ol>
          </nav>

          <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <ProductGallery />
            </div>

            <div id="buy">
              <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-4xl">
                {pageTitle}
              </h1>
              <p className="mt-2 text-lg text-muted">
                A magic eraser, also called a magic sponge, is a melamine foam cleaning sponge for everyday marks. Each
                sponge measures {spongeSize}.
                {each !== null && ` The best-value pack works out to about ${formatPaise(each)} per sponge.`}
              </p>
              <div className="mt-3">
                <RatingInline />
              </div>

              <div className="mt-4">
                <PriceBlock />
              </div>

              <ul className="mt-4 space-y-2">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-ink-soft">
                    <Check className="mt-0.5 size-5 shrink-0 text-success" /> {h}
                  </li>
                ))}
              </ul>

              <div id="choose-pack" className="mt-6 scroll-mt-24">
                <PackOptions />
                <PackUpgradeNudge />
              </div>
              <div className="mt-6">
                <QtyStepper />
              </div>
              <div className="mt-5">
                <SelectedOrderSummary onlinePayments={onlinePayments} />
              </div>
              <div className="mt-6">
                <BuyButtons id="buy-buttons" />
              </div>

              <ul className="mt-6 space-y-3 rounded-2xl border border-line p-4 text-sm">
                <li className="flex items-start gap-3">
                  <Truck className="mt-0.5 size-5 shrink-0 text-brand" />
                  <DeliveryCheck />
                </li>
                <li className="flex items-start gap-3">
                  <HandCoins className="mt-0.5 size-5 shrink-0 text-brand" />
                  <span>
                    {!storefront.codEnabled ? (
                      <>
                        <strong>Pay online</strong> securely with UPI, card or netbanking.
                      </>
                    ) : onlinePayments ? (
                      <>
                        <strong>Pay online</strong> with UPI, card or netbanking, or <strong>Cash on Delivery</strong>
                        {codCharge}.
                      </>
                    ) : (
                      <>
                        <strong>Cash on Delivery</strong> available{codCharge}. Pay when it arrives.
                      </>
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <RefreshCcw className="mt-0.5 size-5 shrink-0 text-brand" />
                  <span>
                    Damaged or defective? Free replacement or refund within {siteConfig.shipping.claimWindowDays} days
                    of delivery.{" "}
                    <Link href="/policies/refund" className="font-semibold text-brand hover:underline">
                      Policy
                    </Link>
                  </span>
                </li>
              </ul>

              <BuyingGuide />
              <div className="mt-4">
                <ReviewHighlight />
              </div>
            </div>
          </div>
        </Container>
        <StickyBuyBar hideWhileVisibleId="buy-buttons" />
        <ViewContentEvent />
      </PackSelectionProvider>

      <Container className="pb-4">
        <TrustStrip />
      </Container>

      <Container className="py-5">
        <nav aria-label="Product sections" className="flex flex-wrap justify-center gap-2 text-sm font-semibold">
          {[
            ["#choose-pack", "Compare packs"],
            ["#results", "See results"],
            ...(displayedVideoReviews.length ? [["#video-reviews", "Videos"]] : []),
            ["#how-it-works", "How to use"],
            ...(displayedReviews.length ? [["#reviews", "Reviews"]] : []),
            ["#product-faq", "Questions"],
          ].map(([href, label]) => (
            <a key={href} href={href} className="rounded-full border border-line px-4 py-2 hover:bg-surface">
              {label}
            </a>
          ))}
        </nav>
      </Container>

      {/* Proof first: what it does, then who it worked for. */}
      <Section id="results">
        <div className="grid items-center gap-6 md:grid-cols-2 md:gap-10">
          <div className="order-2 md:order-1">
            <BeforeAfter
              before={{
                src: "/images/compare/switchboard-dirty.webp",
                alt: "Switchboard and wall covered in grey finger marks and grime, before cleaning",
                width: 1536,
                height: 1024,
              }}
              after={{
                src: "/images/compare/switchboard-clean.webp",
                alt: "The same switchboard and wall, spotless after cleaning with a magic sponge",
                width: 1536,
                height: 1024,
              }}
            />
            <p className="mt-3 text-center text-sm text-muted">Drag the slider to see the difference</p>
          </div>
          <div className="order-1 md:order-2">
            <SectionHeading
              align="left"
              eyebrow="See the difference"
              title="Grime lifts off with just water"
              description={product.description}
            />
          </div>
        </div>
      </Section>

      <VideoReviewsSection shopHref="#buy" reviewsHref={displayedReviews.length ? "#reviews" : undefined} />

      <Section className="bg-surface">
        <SectionHeading eyebrow="What it cleans" title="Made for everyday marks" />
        <UseCases />
        <nav aria-label="Popular uses" className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm">
          <span className="font-bold">Popular uses</span>
          {Object.values(useCaseLandings).map(({ href, label }) => (
            <Link key={href} href={href} className="font-semibold text-brand underline underline-offset-2">
              {label}
            </Link>
          ))}
        </nav>
      </Section>

      {displayedReviews.length > 0 && (
        <Section id="reviews">
          <SectionHeading eyebrow="Reviews" title="What customers say" />
          <ReviewsSection initialCount={4} />
        </Section>
      )}

      <Section id="how-it-works" className="bg-surface">
        <SectionHeading eyebrow="How to use" title="Wet. Rub. Wipe." />
        <HowItWorks />
      </Section>

      <Section>
        <SectionHeading
          eyebrow="Why Hello Tidy"
          title="Less scrubbing, no detergent"
          description="How a Hello Tidy sponge compares with the usual cloth and cleaner, including where it isn't the right tool."
        />
        <div className="mx-auto max-w-3xl">
          <CompareTable />
        </div>
        <div className="mx-auto mt-8 max-w-3xl">
          <AvoidList />
        </div>
      </Section>

      <Section id="names" className="bg-surface">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="mb-4 text-2xl font-extrabold tracking-tight text-balance">
              Magic sponge, melamine sponge, magic eraser: the same thing
            </h2>
            <div className="space-y-4 text-ink-soft">
              <p>
                These are different names for one product: a block of white melamine foam that you wet and rub on a
                mark. In India it is often sold as a magic sponge or magic cleaning sponge. The name magic eraser is
                best known from Mr. Clean&apos;s Magic Eraser.
              </p>
              <p>
                The Hello Tidy magic eraser sponge is plain melamine foam, {spongeSize} each. It needs only water: the
                hard, fine foam lifts marks by gentle abrasion, like a pencil eraser. That is also why it wears down
                with use and can dull glossy finishes, so test a hidden spot first.
              </p>
              <p>
                New to it? Read{" "}
                <Link
                  href="/guides/what-is-a-magic-eraser"
                  className="font-semibold text-brand underline underline-offset-2"
                >
                  what a magic eraser is and how it works
                </Link>
                .
              </p>
            </div>
          </div>
          {storefront.packs.length > 0 && (
            <div>
              <h2 className="mb-4 text-2xl font-extrabold tracking-tight">Which pack do I need?</h2>
              <PackGuideTable packs={storefront.packs} />
              <p className="mt-3 text-sm text-muted">
                Prices include free delivery across India. Bigger packs cost less per sponge.
              </p>
            </div>
          )}
        </div>
      </Section>

      <Section>
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="mb-6 text-2xl font-extrabold tracking-tight">Product details</h2>
            <SpecsTable />
          </div>
          <div id="product-faq" className="scroll-mt-24">
            <h2 className="mb-6 text-2xl font-extrabold tracking-tight">Before you buy: your questions answered</h2>
            <FaqList faqs={faqs} />
          </div>
        </div>
      </Section>

      <Section className="bg-surface">
        <SectionHeading eyebrow="From pack to doorstep" title="Know what happens next" />
        <OrderSteps />
      </Section>

      <Container className="pb-16 sm:pb-20">
        <FinalCta />
      </Container>

      <JsonLd
        data={[
          productJsonLd(storefront, genuineReviews),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: pageTitle, path: `/products/${product.slug}` },
          ]),
          faqJsonLd(faqs),
          ...publishedVideoReviews.map(videoJsonLd),
        ]}
      />
    </>
  );
}
