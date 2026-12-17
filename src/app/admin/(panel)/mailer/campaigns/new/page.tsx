import type { Metadata } from "next";
import { CampaignEditor } from "@/components/admin/mailer/campaign-editor";
import { PageHeader } from "@/components/admin/ui";
import { requireOwner } from "@/lib/auth/dal";
import { getEditorData } from "@/lib/mailer/data";

export const metadata: Metadata = { title: "New campaign" };

/** Internal page: always rendered per request, navigation may block. */
export const instant = false;

export default async function NewCampaignPage() {
  const user = await requireOwner();
  const data = await getEditorData();
  return (
    <div>
      <PageHeader title="New campaign" back={{ href: "/admin/mailer", label: "Campaigns" }} />
      <CampaignEditor draft={null} ctx={{ ...data, canSend: data.env.canSend }} me={user.email} />
    </div>
  );
}
