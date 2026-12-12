import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PackSection } from "@/components/product/pack-section";
import { FaqList } from "@/components/product/sections";
import { JsonLd } from "@/components/seo/json-ld";
import { LinkButton } from "@/components/ui/button";
import { Container, Section, SectionHeading } from "@/components/ui/layout";
import type { Faq } from "@/config/faq";
import { product } from "@/config/products";
import { siteConfig } from "@/config/site";
import { getGuide } from "@/content/guides";
import { getStorefront } from "@/lib/catalog/storefront";
import { lowestPrice } from "@/lib/catalog/types";
import { formatPaise } from "@/lib/money";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";

type Advice = { title: string; text: string };

type UseLanding = {
  href: string;
  label: string;
  image: string;
  imageAlt: string;
  heading: string;
  intro: string;
  marks: { title: string; items: Advice[] };
  surfaces: { title: string; items: Advice[] };
  steps: { title: string; items: Advice[] };
  stop: string;
  guideSlugs: string[];
  faqs: Faq[];
};

export async function buildUseLandingMetadata(
  landing: Pick<UseLanding, "href" | "image" | "imageAlt">,
  title: string,
  summary: string,
): Promise<Metadata> {
  const from = lowestPrice(await getStorefront());
  const description = from === null ? summary : `${summary} Packs from ${formatPaise(from)}.`;
  const images = [{ url: landing.image, alt: landing.imageAlt }];
  return {
    title,
    description,
    alternates: { canonical: landing.href },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      url: landing.href,
      title,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export async function UseLandingPage({ landing }: { landing: UseLanding }) {
  const storefront = await getStorefront();
  const from = lowestPrice(storefront);
  const guides = landing.guideSlugs.map(getGuide).filter((guide) => guide !== undefined);

  return (
    <>
      <section className="bg-gradient-to-b from-brand-soft/70 to-white">
        <Container className="pt-6 pb-12 sm:pt-8 sm:pb-16">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="hover:text-ink">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-ink" aria-current="page">
                {landing.label}
              </li>
            </ol>
          </nav>
          <div className="grid items-center gap-6 md:grid-cols-2 lg:gap-12">
            <div>
              <h1 className="text-4xl leading-tight font-extrabold tracking-tight text-balance sm:text-5xl">
                {landing.heading}
              </h1>
              <p className="mt-4 max-w-lg text-lg text-pretty text-muted">{landing.intro}</p>
              {from !== null && <p className="mt-5 font-bold text-ink">Packs from {formatPaise(from)}</p>}
              <div id="hero-cta" className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <LinkButton href="#packs" size="lg">
                  Shop packs <ArrowRight className="size-5" aria-hidden="true" />
                </LinkButton>
                <LinkButton href={`/products/${product.slug}`} size="lg" variant="outline">
                  View product details
                </LinkButton>
              </div>
            </div>
            <Image
              src={landing.image}
              alt={landing.imageAlt}
              width={1024}
              height={768}
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 1152px) 528px, (min-width: 768px) 50vw, 100vw"
              className="aspect-[4/3] w-full rounded-3xl object-cover shadow-card"
            />
          </div>
        </Container>
      </section>

      <Section>
        <div className="mx-auto max-w-3xl">
          <SectionHeading title={landing.marks.title} align="left" />
          <ul className="grid gap-3 sm:grid-cols-2">
            {landing.marks.items.map(({ title, text }) => (
              <li key={title} className="rounded-2xl border border-line p-4 sm:p-5">
                <h3 className="font-bold">{title}</h3>
                <p className="mt-1 text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section className="bg-surface">
        <div className="mx-auto max-w-3xl">
          <SectionHeading title={landing.surfaces.title} align="left" />
          <dl className="divide-y divide-line rounded-3xl border border-line bg-white px-5 sm:px-6">
            {landing.surfaces.items.map(({ title, text }) => (
              <div key={title} className="grid gap-1 py-4 sm:grid-cols-[1fr_2fr] sm:gap-4 sm:py-5">
                <dt className="font-bold">{title}</dt>
                <dd className="text-muted">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <Section>
        <div className="mx-auto max-w-3xl">
          <SectionHeading title={landing.steps.title} align="left" />
          <ol className="list-decimal space-y-4 pl-6 marker:font-extrabold marker:text-brand">
            {landing.steps.items.map(({ title, text }) => (
              <li key={title} className="pl-1 text-muted">
                <strong className="text-ink">{title}</strong> {text}
              </li>
            ))}
          </ol>
          <div className="mt-8 rounded-3xl border border-warn/25 bg-warn-soft p-5 sm:p-6">
            <h2 className="text-xl font-extrabold">When to stop</h2>
            <p className="mt-2 text-ink-soft">{landing.stop}</p>
          </div>
        </div>
      </Section>

      <PackSection codEnabled={storefront.codEnabled} />

      <Section className="bg-surface">
        <div className="mx-auto max-w-3xl">
          <SectionHeading title="Guides" align="left" />
          <ul className="space-y-3">
            {guides.map((guide) => (
              <li key={guide.slug}>
                <Link href={`/guides/${guide.slug}`} className="font-semibold text-brand underline underline-offset-2">
                  {guide.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section>
        <div className="mx-auto max-w-3xl">
          <SectionHeading title="Frequently asked questions" align="left" />
          <FaqList faqs={landing.faqs} />
        </div>
      </Section>

      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: landing.label, path: landing.href },
          ]),
          faqJsonLd(landing.faqs),
        ]}
      />
    </>
  );
}
