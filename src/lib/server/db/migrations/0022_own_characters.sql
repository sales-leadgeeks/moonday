ALTER TABLE "character_profiles" ADD COLUMN "user_id" uuid;--> statement-breakpoint
ALTER TABLE "character_profiles" ADD CONSTRAINT "character_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "character_profiles_user_idx" ON "character_profiles" USING btree ("user_id");