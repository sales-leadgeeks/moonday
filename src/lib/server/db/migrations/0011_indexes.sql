-- Two requests at once could store a day's reflection or a memory's vector twice. Keep the newest of
-- each, so the constraints below can hold.
DELETE FROM "daily_reflections" older USING "daily_reflections" newer
WHERE older."user_id" = newer."user_id" AND older."date" = newer."date"
	AND (older."updated_at", older."id") < (newer."updated_at", newer."id");--> statement-breakpoint
DELETE FROM "memory_embeddings" older USING "memory_embeddings" newer
WHERE older."memory_id" = newer."memory_id"
	AND (older."created_at", older."id") < (newer."created_at", newer."id");--> statement-breakpoint
CREATE INDEX "ai_provider_logs_created_idx" ON "ai_provider_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "conversations_user_updated_idx" ON "conversations" USING btree ("user_id","updated_at");--> statement-breakpoint
CREATE INDEX "conversations_active_character_idx" ON "conversations" USING btree ("active_character_id");--> statement-breakpoint
CREATE INDEX "memories_user_updated_idx" ON "memories" USING btree ("user_id","updated_at");--> statement-breakpoint
CREATE INDEX "memories_source_conversation_idx" ON "memories" USING btree ("source_conversation_id");--> statement-breakpoint
CREATE INDEX "memories_source_message_idx" ON "memories" USING btree ("source_message_id");--> statement-breakpoint
CREATE INDEX "messages_conversation_created_idx" ON "messages" USING btree ("conversation_id","created_at","id");--> statement-breakpoint
CREATE INDEX "mood_logs_user_created_idx" ON "mood_logs" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "response_feedback_message_idx" ON "response_feedback" USING btree ("message_id");--> statement-breakpoint
ALTER TABLE "daily_reflections" ADD CONSTRAINT "daily_reflections_user_date_idx" UNIQUE("user_id","date");--> statement-breakpoint
ALTER TABLE "memory_embeddings" ADD CONSTRAINT "memory_embeddings_memory_idx" UNIQUE("memory_id");
-- rollback (only after the previous app release is live; it needs neither):
--   DROP INDEX the nine indexes above, and
--   ALTER TABLE "daily_reflections" DROP CONSTRAINT "daily_reflections_user_date_idx";
--   ALTER TABLE "memory_embeddings" DROP CONSTRAINT "memory_embeddings_memory_idx";
--   DELETE FROM "drizzle"."__drizzle_migrations" WHERE "created_at" = 1798120585247;
