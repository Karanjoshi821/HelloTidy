import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { BrandLogo } from "@/components/art";
import { UnsubscribeControls } from "@/components/mailer/unsubscribe-controls";
import { siteConfig } from "@/config/site";
import { getMailerSettings } from "@/lib/mailer/settings";
import { suppressionReason, verifyUnsubscribeToken } from "@/lib/mailer/suppression";

export const metadata: Metadata = {
  title: "Email preferences",
  robots: { index: false, follow: false, nocache: true },
};

/**
 * Where the unsubscribe link in a marketing email lands. Nothing changes until
 * a button is pressed, so link scanners that open it never unsubscribe anyone.
 * Outside the storefront layout on purpose: no visit tracking of the token.
 */
export default function UnsubscribePage({ params }: PageProps<"/unsubscribe/[token]">) {
  return (
    <div className="flex min-h-dvh flex-1 items-center justify-center bg-surface px-4 py-16">
      <main className="w-full max-w-md rounded-3xl bg-white p-7 shadow-card sm:p-8">
        <Link href="/" aria-label={`${siteConfig.name} home`} className="inline-block">
          <BrandLogo className="h-9 w-auto" />
        </Link>
        <Suspense fallback={<div className="mt-6 h-40 animate-pulse rounded-2xl bg-surface" aria-busy="true" />}>
          <Preferences params={params} />
        </Suspense>
      </main>
    </div>
  );
}

async function Preferences({ params }: { params: PageProps<"/unsubscribe/[token]">["params"] }) {
  // Always per request: the page reads the person's current status.
  await connection();
  const { token } = await params;
  const email = verifyUnsubscribeToken(token);
  if (!email) {
    return (
      <div className="mt-6 space-y-2">
        <h1 className="text-2xl font-extrabold tracking-tight">This link doesn&apos;t work.</h1>
        <p className="text-sm leading-relaxed text-muted">
          It may have been cut short when it was copied. Open the unsubscribe link from the email again, or write to{" "}
          <a href={`mailto:${siteConfig.contact.email}`} className="font-semibold text-brand underline">
            {siteConfig.contact.email}
          </a>{" "}
          and we&apos;ll take you off the list.
        </p>
      </div>
    );
  }
  const [reason, settings] = await Promise.all([suppressionReason(email), getMailerSettings()]);
  return (
    <UnsubscribeControls
      token={token}
      email={email}
      sender={settings.footerName}
      initial={reason ? (reason === "unsubscribed" ? "unsubscribed" : "blocked") : "subscribed"}
    />
  );
}
