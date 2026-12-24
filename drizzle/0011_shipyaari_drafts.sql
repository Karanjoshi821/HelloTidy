ALTER TABLE "orders" ADD COLUMN "shipyaari_ref" text;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "shipyaari_synced_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "shipyaari_error" text;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "shipyaari_claimed_at" timestamp with time zone;