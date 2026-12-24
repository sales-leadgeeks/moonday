CREATE TABLE "journal_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"kind" text DEFAULT 'free' NOT NULL,
	"day" text NOT NULL,
	"title" text,
	"content" text NOT NULL,
	"is_draft" boolean DEFAULT false NOT NULL,
	"mood_log_id" uuid,
	"conversation_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "journal_entries" ADD CONSTRAINT "journal_entries_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "journal_entries" ADD CONSTRAINT "journal_entries_mood_log_id_mood_logs_id_fk" FOREIGN KEY ("mood_log_id") REFERENCES "public"."mood_logs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "journal_entries" ADD CONSTRAINT "journal_entries_conversation_id_conversations_id_fk" FOREIGN KEY ("conversation_id") REFERENCES "public"."conversations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "journal_entries_user_day_idx" ON "journal_entries" USING btree ("user_id","day");--> statement-breakpoint
CREATE INDEX "journal_entries_mood_log_idx" ON "journal_entries" USING btree ("mood_log_id");--> statement-breakpoint
CREATE INDEX "journal_entries_conversation_idx" ON "journal_entries" USING btree ("conversation_id");