import { Tabs } from "@/components/admin/ui";

const TABS = [
  { key: "campaigns", href: "/admin/mailer", label: "Campaigns" },
  { key: "contacts", href: "/admin/mailer/contacts", label: "Contacts" },
  { key: "sending", href: "/admin/mailer/sending", label: "Sending" },
  { key: "do-not-email", href: "/admin/mailer/do-not-email", label: "Do-not-email" },
] as const;

export type MailerTab = (typeof TABS)[number]["key"];

/** The Mailer's sub-pages, as pill tabs under the page title. */
export function MailerTabs({ active }: { active: MailerTab }) {
  return (
    <Tabs
      label="Mailer sections"
      items={TABS.map((t) => ({ href: t.href, label: t.label, active: t.key === active }))}
    />
  );
}
