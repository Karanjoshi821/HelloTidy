CREATE TABLE "mailer_campaigns" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"subject" text DEFAULT '' NOT NULL,
	"preheader" text,
	"body_html" text DEFAULT '' NOT NULL,
	"audience" jsonb DEFAULT '{"tags":[],"excludeTags":[]}'::jsonb NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"scheduled_at" timestamp with time zone,
	"total" integer DEFAULT 0 NOT NULL,
	"sent" integer DEFAULT 0 NOT NULL,
	"failed" integer DEFAULT 0 NOT NULL,
	"skipped" integer DEFAULT 0 NOT NULL,
	"delivered" integer DEFAULT 0 NOT NULL,
	"bounced" integer DEFAULT 0 NOT NULL,
	"complained" integer DEFAULT 0 NOT NULL,
	"opened" integer DEFAULT 0 NOT NULL,
	"clicked" integer DEFAULT 0 NOT NULL,
	"started_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	"created_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mailer_contacts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"name" text,
	"company" text,
	"city" text,
	"tags" text[] DEFAULT '{}'::text[] NOT NULL,
	"fields" jsonb,
	"source" text DEFAULT 'manual' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mailer_sends" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"campaign_id" uuid NOT NULL,
	"contact_id" uuid,
	"email" text NOT NULL,
	"name" text,
	"vars" jsonb,
	"status" text DEFAULT 'pending' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"next_attempt_at" timestamp with time zone DEFAULT now() NOT NULL,
	"claimed_at" timestamp with time zone,
	"sent_at" timestamp with time zone,
	"provider_message_id" text,
	"error" text,
	"delivered_at" timestamp with time zone,
	"opened_at" timestamp with time zone,
	"clicked_at" timestamp with time zone,
	"bounced_at" timestamp with time zone,
	"complained_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mailer_settings" (
	"id" text PRIMARY KEY DEFAULT 'global' NOT NULL,
	"paused" boolean DEFAULT false NOT NULL,
	"footer_name" text DEFAULT 'Hello Tidy' NOT NULL,
	"footer_address" text,
	"from_name" text DEFAULT 'Hello Tidy' NOT NULL,
	"from_email" text DEFAULT 'contact@hellotidy.in' NOT NULL,
	"reply_to" text DEFAULT 'support@hellotidy.in' NOT NULL,
	"warmup_started_on" date,
	"warmup_start_per_day" integer DEFAULT 15 NOT NULL,
	"warmup_growth_pct" integer DEFAULT 40 NOT NULL,
	"max_per_day" integer DEFAULT 280 NOT NULL,
	"send_hour_start" integer DEFAULT 10 NOT NULL,
	"send_hour_end" integer DEFAULT 19 NOT NULL,
	"last_run_at" timestamp with time zone,
	"last_run_error" text,
	"updated_by" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "mailer_settings_singleton" CHECK ("mailer_settings"."id" = 'global')
);
--> statement-breakpoint
CREATE TABLE "mailer_suppressions" (
	"email" text PRIMARY KEY NOT NULL,
	"reason" text NOT NULL,
	"campaign_id" uuid,
	"note" text,
	"created_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "mailer_sends" ADD CONSTRAINT "mailer_sends_campaign_id_mailer_campaigns_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."mailer_campaigns"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mailer_sends" ADD CONSTRAINT "mailer_sends_contact_id_mailer_contacts_id_fk" FOREIGN KEY ("contact_id") REFERENCES "public"."mailer_contacts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mailer_suppressions" ADD CONSTRAINT "mailer_suppressions_campaign_id_mailer_campaigns_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."mailer_campaigns"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "mailer_campaigns_status_idx" ON "mailer_campaigns" USING btree ("status","scheduled_at");--> statement-breakpoint
CREATE INDEX "mailer_campaigns_updated_idx" ON "mailer_campaigns" USING btree ("updated_at");--> statement-breakpoint
CREATE UNIQUE INDEX "mailer_contacts_email_idx" ON "mailer_contacts" USING btree ("email");--> statement-breakpoint
CREATE INDEX "mailer_contacts_tags_idx" ON "mailer_contacts" USING gin ("tags");--> statement-breakpoint
CREATE INDEX "mailer_contacts_created_idx" ON "mailer_contacts" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "mailer_sends_campaign_email_idx" ON "mailer_sends" USING btree ("campaign_id","email");--> statement-breakpoint
CREATE UNIQUE INDEX "mailer_sends_provider_message_idx" ON "mailer_sends" USING btree ("provider_message_id") WHERE "mailer_sends"."provider_message_id" is not null;--> statement-breakpoint
CREATE INDEX "mailer_sends_queue_idx" ON "mailer_sends" USING btree ("campaign_id","status","next_attempt_at");--> statement-breakpoint
CREATE INDEX "mailer_sends_sent_idx" ON "mailer_sends" USING btree ("sent_at");--> statement-breakpoint
INSERT INTO "mailer_settings" ("id") VALUES ('global') ON CONFLICT ("id") DO NOTHING;