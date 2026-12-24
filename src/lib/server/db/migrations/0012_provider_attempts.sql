ALTER TABLE "ai_provider_logs" ADD COLUMN "outcome" text DEFAULT 'ok' NOT NULL;--> statement-breakpoint
ALTER TABLE "ai_provider_logs" ADD COLUMN "error_category" text;--> statement-breakpoint
ALTER TABLE "ai_provider_logs" ADD COLUMN "first_token_ms" integer;--> statement-breakpoint
ALTER TABLE "ai_provider_logs" ADD COLUMN "fallback_from" text;