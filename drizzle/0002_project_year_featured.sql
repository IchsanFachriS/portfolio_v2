ALTER TABLE "portfolio"."project" ADD COLUMN "year" text;--> statement-breakpoint
ALTER TABLE "portfolio"."project" ADD COLUMN "featured" boolean DEFAULT false NOT NULL;--> statement-breakpoint
UPDATE "portfolio"."project" SET "featured" = true;