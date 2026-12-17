import type { Metadata } from "next";
import Link from "next/link";
import { Search, Users } from "lucide-react";
import { AddContactsButton, ContactsTable, ImportCsvButton } from "@/components/admin/mailer/contact-controls";
import { MailerTabs } from "@/components/admin/mailer/mailer-tabs";
import {
  adminInput,
  adminSelect,
  Card,
  EmptyState,
  listHref,
  PageHeader,
  Pagination,
  param,
} from "@/components/admin/ui";
import { buttonClasses } from "@/components/ui/button";
import { requireOwner } from "@/lib/auth/dal";
import { getContactsPage, MAILER_PAGE_SIZE } from "@/lib/mailer/data";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Mailer contacts" };

/** Internal page: always rendered per request, navigation may block. */
export const instant = false;

export default async function MailerContactsPage({ searchParams }: PageProps<"/admin/mailer/contacts">) {
  await requireOwner();
  const sp = await searchParams;
  const current = { q: param(sp.q)?.trim() || undefined, tag: param(sp.tag) || undefined };
  const page = Math.max(1, Number.parseInt(param(sp.page) ?? "1", 10) || 1);
  const { rows, total, pageCount, all, tags } = await getContactsPage({ ...current, page });
  const tagNames = tags.map((t) => t.tag);

  return (
    <div className="space-y-4">
      <PageHeader
        title="Mailer"
        description={`${all.toLocaleString("en-IN")} contacts. Tags make groups you can send to.`}
        actions={
          <>
            <AddContactsButton tagSuggestions={tagNames} />
            <ImportCsvButton tagSuggestions={tagNames} />
          </>
        }
      />
      <MailerTabs active="contacts" />
      <form className="flex flex-wrap gap-2" action="/admin/mailer/contacts" role="search">
        <div className="relative min-w-0 flex-1 basis-64">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
          <input
            name="q"
            type="search"
            defaultValue={current.q}
            placeholder="Email, name, company or city"
            className={cn(adminInput, "pl-10")}
            aria-label="Search contacts"
          />
        </div>
        <select name="tag" defaultValue={current.tag ?? ""} className={cn(adminSelect, "sm:w-48")} aria-label="Tag">
          <option value="">All tags</option>
          {tags.map((t) => (
            <option key={t.tag} value={t.tag}>
              {t.tag} ({t.count})
            </option>
          ))}
        </select>
        <button type="submit" className={buttonClasses("secondary", "sm", "h-11 sm:h-10")}>
          Go
        </button>
      </form>
      {(current.q || current.tag) && (
        <p className="text-sm">
          {total.toLocaleString("en-IN")} match ·{" "}
          <Link href="/admin/mailer/contacts" className="text-brand underline">
            clear
          </Link>
        </p>
      )}
      <Card bodyClassName="p-0 sm:p-0">
        {rows.length === 0 ? (
          <EmptyState icon={Users} title={current.q || current.tag ? "No contacts match" : "No contacts yet"}>
            Add people by pasting a list, or import a CSV saved from Excel or Google Sheets.
          </EmptyState>
        ) : (
          <ContactsTable
            key={`${page}-${current.q ?? ""}-${current.tag ?? ""}`}
            tagSuggestions={tagNames}
            contacts={rows.map((r) => ({
              id: r.id,
              email: r.email,
              name: r.name,
              company: r.company,
              city: r.city,
              tags: r.tags,
              fieldCount: r.fields ? Object.keys(r.fields).length : 0,
              suppressed: r.suppressed,
            }))}
          />
        )}
      </Card>
      <Pagination
        page={page}
        pageCount={pageCount}
        total={total}
        pageSize={MAILER_PAGE_SIZE}
        noun={["contact", "contacts"]}
        href={(p) => listHref("/admin/mailer/contacts", current, { page: p })}
      />
    </div>
  );
}
