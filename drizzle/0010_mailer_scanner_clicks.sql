ALTER TABLE "mailer_sends" ADD COLUMN "scanned_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "mailer_sends_scanned_idx" ON "mailer_sends" USING btree ("scanned_at") WHERE "mailer_sends"."scanned_at" is not null;--> statement-breakpoint
-- Clicks within 3 minutes of sending were company link checkers, not people (SCANNER_CLICK_MS).
UPDATE "mailer_sends" SET "scanned_at" = "clicked_at", "clicked_at" = NULL
WHERE "clicked_at" IS NOT NULL AND "sent_at" IS NOT NULL AND "clicked_at" < "sent_at" + interval '3 minutes';--> statement-breakpoint
UPDATE "mailer_campaigns" c SET "clicked" = (SELECT count("clicked_at") FROM "mailer_sends" s WHERE s."campaign_id" = c."id");
