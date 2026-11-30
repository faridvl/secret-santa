DROP INDEX "participants_group_name_unique";--> statement-breakpoint
ALTER TABLE "participants" ADD COLUMN "name_key" text;--> statement-breakpoint
UPDATE "participants" SET "name_key" = lower(trim("name")) WHERE "name_key" IS NULL;--> statement-breakpoint
ALTER TABLE "participants" ALTER COLUMN "name_key" SET NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "participants_group_name_key_unique" ON "participants" USING btree ("group_id","name_key");
