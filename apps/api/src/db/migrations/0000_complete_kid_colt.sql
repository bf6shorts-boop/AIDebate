CREATE EXTENSION IF NOT EXISTS "pgcrypto";--> statement-breakpoint
CREATE TYPE "public"."debate_phase" AS ENUM('opening', 'rebuttal', 'closing');--> statement-breakpoint
CREATE TYPE "public"."debate_status" AS ENUM('pending', 'clarifying', 'generating', 'completed', 'failed');--> statement-breakpoint
CREATE TYPE "public"."participant_side" AS ENUM('A', 'B');--> statement-breakpoint
CREATE TABLE "debate_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"debate_id" uuid NOT NULL,
	"participant_id" uuid NOT NULL,
	"phase" "debate_phase" NOT NULL,
	"turn_number" integer NOT NULL,
	"bubble_index" integer NOT NULL,
	"sequence_index" integer NOT NULL,
	"content" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "debate_participants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"debate_id" uuid NOT NULL,
	"persona_id" uuid NOT NULL,
	"side" "participant_side" NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"avatar" text NOT NULL,
	"bio" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "debate_summary" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"debate_id" uuid NOT NULL,
	"winner_side" "participant_side",
	"summary" text NOT NULL,
	"reasoning" text NOT NULL,
	"key_takeaways" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "debate_summary_debate_id_unique" UNIQUE("debate_id")
);
--> statement-breakpoint
CREATE TABLE "debates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"topic_input" text NOT NULL,
	"debate_question" text,
	"criteria" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"candidates" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"status" "debate_status" DEFAULT 'pending' NOT NULL,
	"error_message" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"started_at" timestamp with time zone,
	"completed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "personas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"avatar" text NOT NULL,
	"bio" text NOT NULL,
	"personality" text NOT NULL,
	"speaking_style" text NOT NULL,
	"tone" text NOT NULL,
	"beliefs" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"argument_style" text NOT NULL,
	"common_patterns" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"rules" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"example_phrases" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "debate_messages" ADD CONSTRAINT "debate_messages_debate_id_debates_id_fk" FOREIGN KEY ("debate_id") REFERENCES "public"."debates"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "debate_messages" ADD CONSTRAINT "debate_messages_participant_id_debate_participants_id_fk" FOREIGN KEY ("participant_id") REFERENCES "public"."debate_participants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "debate_participants" ADD CONSTRAINT "debate_participants_debate_id_debates_id_fk" FOREIGN KEY ("debate_id") REFERENCES "public"."debates"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "debate_participants" ADD CONSTRAINT "debate_participants_persona_id_personas_id_fk" FOREIGN KEY ("persona_id") REFERENCES "public"."personas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "debate_summary" ADD CONSTRAINT "debate_summary_debate_id_debates_id_fk" FOREIGN KEY ("debate_id") REFERENCES "public"."debates"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "debate_messages_debate_sequence_idx" ON "debate_messages" USING btree ("debate_id","sequence_index");--> statement-breakpoint
CREATE UNIQUE INDEX "debate_participants_debate_side_idx" ON "debate_participants" USING btree ("debate_id","side");--> statement-breakpoint
CREATE INDEX "debate_participants_debate_idx" ON "debate_participants" USING btree ("debate_id");--> statement-breakpoint
CREATE INDEX "debates_status_created_idx" ON "debates" USING btree ("status","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "personas_slug_idx" ON "personas" USING btree ("slug");
