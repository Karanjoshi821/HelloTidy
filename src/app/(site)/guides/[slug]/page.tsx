import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { product } from "@/config/products";
import { getPublishedVideoReview } from "@/config/video-reviews";
import Image from "next/image";
import { GuideVideos } from "@/components/guide-videos";
import { JsonLd } from "@/components/seo/json-ld";
import { LinkButton } from "@/components/ui/button";
import { Container } from "@/components/ui/layout";
import { getGuide, guides } from "@/content/guides";
import { getStorefront } from "@/lib/catalog/storefront";
import { lowestPrice } from "@/lib/catalog/types";
import { formatPaise } from "@/lib/money";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, videoJsonLd } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

/** Prerendered for every slug; links resolve the article after the click. */
export const instant = false;

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  if (!guide) return {};
  const path = `/guides/${guide.slug}`;
  return {
    title: guide.metaTitle,
    description: guide.description,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      url: path,
      title: guide.title,
      description: guide.description,
      publishedTime: guide.published,
      modifiedTime: guide.updated,
    },
    twitter: { title: guide.title, description: guide.description },
  };
}

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();
  const path = `/guides/${guide.slug}`;
  const related =
    guide.related
      ?.filter((slug) => slug !== guide.slug)
      .map(getGuide)
      .filter((g) => g !== undefined) ?? guides.filter((g) => g.slug !== guide.slug);
  const surfaceLists = [
    { title: "Works on", surfaces: guide.worksOn },
    { title: "Avoid on", surfaces: guide.avoidOn },
  ];
  const faqs = guide.faqs ?? [];
  const videos = (guide.videos?.ids ?? []).map(getPublishedVideoReview).filter((v) => v !== undefined);
  const storefront = await getStorefront();
  const from = lowestPrice(storefront);

  return (
    <Container className="max-w-3xl py-12 sm:py-16">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:text-ink">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/guides" className="hover:text-ink">
              Guides
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-ink" aria-current="page">
            {guide.cardTitle}
          </li>
        </ol>
      </nav>
      <article>
        <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-4xl">{guide.title}</h1>
        <p className="mt-3 text-sm text-muted">
          <Link href="/about" className="font-semibold text-brand hover:underline">
            By the Hello Tidy team
          </Link>{" "}
          · Updated <time dateTime={guide.updated}>{formatDate(guide.updated)}</time> · {guide.readMinutes} min read
        </p>
        <Image
          src={guide.cover.src}
          alt={guide.cover.alt}
          width={1024}
          height={768}
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 768px) 768px, 100vw"
          className="mt-8 aspect-[16/9] w-full rounded-3xl object-cover"
        />
        {guide.answer && (
          <section className="mt-6 rounded-3xl bg-brand-soft p-5 sm:p-6" aria-labelledby="short-answer">
            <h2 id="short-answer" className="font-bold text-ink">
              Short answer
            </h2>
            <p className="mt-2 text-[17px] leading-relaxed">{guide.answer}</p>
          </section>
        )}
        {surfaceLists.some(({ surfaces }) => surfaces?.length) && (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {surfaceLists.map(({ title, surfaces }) =>
              surfaces?.length ? (
                <div key={title}>
                  <h2 className="text-sm font-bold text-ink">{title}</h2>
                  <ul role="list" className="mt-2 flex flex-wrap gap-2 text-sm">
                    {surfaces.map((surface) => (
                      <li key={surface} className="rounded-full border border-line px-3 py-1">
                        {surface}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null,
            )}
          </div>
        )}
        <div className="prose-brand mt-8 text-[17px]">
          {guide.body()}
          {guide.videos && <GuideVideos heading={guide.videos.heading} videos={videos} />}
          {faqs.length > 0 && (
            <section aria-labelledby="guide-faqs">
              <h2 id="guide-faqs">FAQs</h2>
              {faqs.map(({ q, a }) => (
                <div key={q}>
                  <h3>{q}</h3>
                  <p>{a}</p>
                </div>
              ))}
            </section>
          )}
        </div>
      </article>

      <aside className="mt-12 grid items-center gap-6 rounded-3xl bg-brand-soft p-6 sm:grid-cols-[160px_1fr] sm:p-8">
        <Image
          src={product.cutout.src}
          alt="A stack of Hello Tidy magic eraser sponges"
          width={product.cutout.width}
          height={product.cutout.height}
          sizes="160px"
          className="mx-auto w-full max-w-40"
        />
        <div>
          <p className="text-xl font-extrabold">Try the {product.name}</p>
          <p className="mt-1 text-muted">
            {from !== null && <>Packs from {formatPaise(from)} · </>}Free delivery
            {storefront.codEnabled ? " · Cash on Delivery" : ""}
          </p>
          <LinkButton href={`/products/${product.slug}`} className="mt-4">
            Shop magic eraser sponges <ArrowRight className="size-4" />
          </LinkButton>
        </div>
      </aside>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-lg font-bold">Related guides</h2>
          <ul className="space-y-3">
            {related.map((g) => (
              <li key={g.slug}>
                <Link href={`/guides/${g.slug}`} className="font-semibold text-brand hover:underline">
                  {g.cardTitle}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <JsonLd
        data={[
          articleJsonLd({
            title: guide.title,
            description: guide.description,
            path,
            image: guide.cover.src,
            datePublished: guide.published,
            dateModified: guide.updated,
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Guides", path: "/guides" },
            { name: guide.cardTitle, path },
          ]),
          ...(faqs.length ? [faqJsonLd(faqs)] : []),
          ...videos.map(videoJsonLd),
        ]}
      />
    </Container>
  );
}
