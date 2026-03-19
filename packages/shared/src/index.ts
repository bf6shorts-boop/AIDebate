import { z } from "zod";

const shortMessageSchema = z
  .string()
  .transform((value) => value.replace(/\s+/g, " ").trim())
  .pipe(z.string().min(1).max(280));

export const debateStatusSchema = z.enum([
  "pending",
  "clarifying",
  "generating",
  "completed",
  "failed",
]);

export const participantSideSchema = z.enum(["A", "B"]);

export const debatePhaseSchema = z.enum(["opening", "rebuttal", "closing"]);

export const personaSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1),
  slug: z.string().min(1),
  avatar: z.string().min(1),
  bio: z.string().min(1),
  personality: z.string().min(1),
  speaking_style: z.string().min(1),
  tone: z.string().min(1),
  beliefs: z.array(z.string().min(1)).min(1),
  argument_style: z.string().min(1),
  common_patterns: z.array(z.string().min(1)).min(1),
  rules: z.array(z.string().min(1)).min(1),
  example_phrases: z.array(z.string().min(1)).min(1),
  is_active: z.boolean().default(true),
  created_at: z.string().datetime().optional(),
  updated_at: z.string().datetime().optional(),
});

export const topicClarificationSchema = z.object({
  debate_question: z.string().min(1),
  criteria: z.array(z.string().min(1)).min(2).max(6),
  candidates: z.array(z.string().min(1)).min(2).max(6),
});

export const debateTurnResponseSchema = z.object({
  messages: z
    .array(
      z
        .string()
        .transform((value) => value.replace(/\s+/g, " ").trim())
        .transform((value) => (value.length > 280 ? `${value.slice(0, 277).trimEnd()}...` : value))
        .pipe(shortMessageSchema),
    )
    .min(2)
    .max(4),
});

export const judgeSummarySchema = z.object({
  winner_side: participantSideSchema.nullable(),
  summary: z.string().min(1),
  reasoning: z.string().min(1),
  key_takeaways: z.array(z.string().min(1)).min(2).max(6),
});

export const createDebateInputSchema = z.object({
  persona_a_slug: z.string().min(1),
  persona_b_slug: z.string().min(1),
  topic: z.string().trim().min(10).max(280),
});

export const debateParticipantSchema = z.object({
  id: z.string().uuid(),
  side: participantSideSchema,
  persona_id: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
  avatar: z.string(),
  bio: z.string(),
});

export const debateMessageSchema = z.object({
  id: z.string().uuid(),
  participant_id: z.string().uuid(),
  side: participantSideSchema,
  phase: debatePhaseSchema,
  turn_number: z.number().int().min(1).max(6),
  bubble_index: z.number().int().min(1),
  sequence_index: z.number().int().min(1),
  content: z.string().min(1),
  created_at: z.string().datetime(),
});

export const debateSummaryResponseSchema = z.object({
  winner_side: participantSideSchema.nullable(),
  summary: z.string(),
  reasoning: z.string(),
  key_takeaways: z.array(z.string()),
});

export const debateDetailSchema = z.object({
  id: z.string().uuid(),
  topic_input: z.string(),
  debate_question: z.string().nullable(),
  criteria: z.array(z.string()),
  candidates: z.array(z.string()),
  status: debateStatusSchema,
  error_message: z.string().nullable(),
  created_at: z.string().datetime(),
  started_at: z.string().datetime().nullable(),
  completed_at: z.string().datetime().nullable(),
  participants: z.array(debateParticipantSchema).length(2),
  messages: z.array(debateMessageSchema),
  summary: debateSummaryResponseSchema.nullable(),
});

export const recentDebateSchema = z.object({
  id: z.string().uuid(),
  topic_input: z.string(),
  debate_question: z.string().nullable(),
  created_at: z.string().datetime(),
  participants: z
    .array(
      z.object({
        side: participantSideSchema,
        name: z.string(),
        slug: z.string(),
        avatar: z.string(),
      }),
    )
    .length(2),
});

export type DebateStatus = z.infer<typeof debateStatusSchema>;
export type DebatePhase = z.infer<typeof debatePhaseSchema>;
export type ParticipantSide = z.infer<typeof participantSideSchema>;
export type Persona = z.infer<typeof personaSchema>;
export type TopicClarification = z.infer<typeof topicClarificationSchema>;
export type DebateTurnResponse = z.infer<typeof debateTurnResponseSchema>;
export type JudgeSummary = z.infer<typeof judgeSummarySchema>;
export type CreateDebateInput = z.infer<typeof createDebateInputSchema>;
export type DebateParticipant = z.infer<typeof debateParticipantSchema>;
export type DebateMessage = z.infer<typeof debateMessageSchema>;
export type DebateDetail = z.infer<typeof debateDetailSchema>;
export type RecentDebate = z.infer<typeof recentDebateSchema>;
