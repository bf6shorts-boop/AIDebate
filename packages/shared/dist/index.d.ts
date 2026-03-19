import { z } from 'zod';

declare const debateStatusSchema: z.ZodEnum<["pending", "clarifying", "generating", "completed", "failed"]>;
declare const participantSideSchema: z.ZodEnum<["A", "B"]>;
declare const debatePhaseSchema: z.ZodEnum<["opening", "rebuttal", "closing"]>;
declare const personaSchema: z.ZodObject<{
    id: z.ZodOptional<z.ZodString>;
    name: z.ZodString;
    slug: z.ZodString;
    avatar: z.ZodString;
    bio: z.ZodString;
    personality: z.ZodString;
    speaking_style: z.ZodString;
    tone: z.ZodString;
    beliefs: z.ZodArray<z.ZodString, "many">;
    argument_style: z.ZodString;
    common_patterns: z.ZodArray<z.ZodString, "many">;
    rules: z.ZodArray<z.ZodString, "many">;
    example_phrases: z.ZodArray<z.ZodString, "many">;
    is_active: z.ZodDefault<z.ZodBoolean>;
    created_at: z.ZodOptional<z.ZodString>;
    updated_at: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    slug: string;
    avatar: string;
    bio: string;
    personality: string;
    speaking_style: string;
    tone: string;
    beliefs: string[];
    argument_style: string;
    common_patterns: string[];
    rules: string[];
    example_phrases: string[];
    is_active: boolean;
    id?: string | undefined;
    created_at?: string | undefined;
    updated_at?: string | undefined;
}, {
    name: string;
    slug: string;
    avatar: string;
    bio: string;
    personality: string;
    speaking_style: string;
    tone: string;
    beliefs: string[];
    argument_style: string;
    common_patterns: string[];
    rules: string[];
    example_phrases: string[];
    id?: string | undefined;
    is_active?: boolean | undefined;
    created_at?: string | undefined;
    updated_at?: string | undefined;
}>;
declare const topicClarificationSchema: z.ZodObject<{
    debate_question: z.ZodString;
    criteria: z.ZodArray<z.ZodString, "many">;
    candidates: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    debate_question: string;
    criteria: string[];
    candidates: string[];
}, {
    debate_question: string;
    criteria: string[];
    candidates: string[];
}>;
declare const debateTurnResponseSchema: z.ZodObject<{
    messages: z.ZodArray<z.ZodPipeline<z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, string, string>, z.ZodPipeline<z.ZodEffects<z.ZodString, string, string>, z.ZodString>>, "many">;
}, "strip", z.ZodTypeAny, {
    messages: string[];
}, {
    messages: string[];
}>;
declare const judgeSummarySchema: z.ZodObject<{
    winner_side: z.ZodNullable<z.ZodEnum<["A", "B"]>>;
    summary: z.ZodString;
    reasoning: z.ZodString;
    key_takeaways: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    winner_side: "A" | "B" | null;
    summary: string;
    reasoning: string;
    key_takeaways: string[];
}, {
    winner_side: "A" | "B" | null;
    summary: string;
    reasoning: string;
    key_takeaways: string[];
}>;
declare const createDebateInputSchema: z.ZodObject<{
    persona_a_slug: z.ZodString;
    persona_b_slug: z.ZodString;
    topic: z.ZodString;
}, "strip", z.ZodTypeAny, {
    persona_a_slug: string;
    persona_b_slug: string;
    topic: string;
}, {
    persona_a_slug: string;
    persona_b_slug: string;
    topic: string;
}>;
declare const debateParticipantSchema: z.ZodObject<{
    id: z.ZodString;
    side: z.ZodEnum<["A", "B"]>;
    persona_id: z.ZodString;
    name: z.ZodString;
    slug: z.ZodString;
    avatar: z.ZodString;
    bio: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
    name: string;
    slug: string;
    avatar: string;
    bio: string;
    side: "A" | "B";
    persona_id: string;
}, {
    id: string;
    name: string;
    slug: string;
    avatar: string;
    bio: string;
    side: "A" | "B";
    persona_id: string;
}>;
declare const debateMessageSchema: z.ZodObject<{
    id: z.ZodString;
    participant_id: z.ZodString;
    side: z.ZodEnum<["A", "B"]>;
    phase: z.ZodEnum<["opening", "rebuttal", "closing"]>;
    turn_number: z.ZodNumber;
    bubble_index: z.ZodNumber;
    sequence_index: z.ZodNumber;
    content: z.ZodString;
    created_at: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
    created_at: string;
    side: "A" | "B";
    participant_id: string;
    phase: "opening" | "rebuttal" | "closing";
    turn_number: number;
    bubble_index: number;
    sequence_index: number;
    content: string;
}, {
    id: string;
    created_at: string;
    side: "A" | "B";
    participant_id: string;
    phase: "opening" | "rebuttal" | "closing";
    turn_number: number;
    bubble_index: number;
    sequence_index: number;
    content: string;
}>;
declare const debateSummaryResponseSchema: z.ZodObject<{
    winner_side: z.ZodNullable<z.ZodEnum<["A", "B"]>>;
    summary: z.ZodString;
    reasoning: z.ZodString;
    key_takeaways: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    winner_side: "A" | "B" | null;
    summary: string;
    reasoning: string;
    key_takeaways: string[];
}, {
    winner_side: "A" | "B" | null;
    summary: string;
    reasoning: string;
    key_takeaways: string[];
}>;
declare const debateDetailSchema: z.ZodObject<{
    id: z.ZodString;
    topic_input: z.ZodString;
    debate_question: z.ZodNullable<z.ZodString>;
    criteria: z.ZodArray<z.ZodString, "many">;
    candidates: z.ZodArray<z.ZodString, "many">;
    status: z.ZodEnum<["pending", "clarifying", "generating", "completed", "failed"]>;
    error_message: z.ZodNullable<z.ZodString>;
    created_at: z.ZodString;
    started_at: z.ZodNullable<z.ZodString>;
    completed_at: z.ZodNullable<z.ZodString>;
    participants: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        side: z.ZodEnum<["A", "B"]>;
        persona_id: z.ZodString;
        name: z.ZodString;
        slug: z.ZodString;
        avatar: z.ZodString;
        bio: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        id: string;
        name: string;
        slug: string;
        avatar: string;
        bio: string;
        side: "A" | "B";
        persona_id: string;
    }, {
        id: string;
        name: string;
        slug: string;
        avatar: string;
        bio: string;
        side: "A" | "B";
        persona_id: string;
    }>, "many">;
    messages: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        participant_id: z.ZodString;
        side: z.ZodEnum<["A", "B"]>;
        phase: z.ZodEnum<["opening", "rebuttal", "closing"]>;
        turn_number: z.ZodNumber;
        bubble_index: z.ZodNumber;
        sequence_index: z.ZodNumber;
        content: z.ZodString;
        created_at: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        id: string;
        created_at: string;
        side: "A" | "B";
        participant_id: string;
        phase: "opening" | "rebuttal" | "closing";
        turn_number: number;
        bubble_index: number;
        sequence_index: number;
        content: string;
    }, {
        id: string;
        created_at: string;
        side: "A" | "B";
        participant_id: string;
        phase: "opening" | "rebuttal" | "closing";
        turn_number: number;
        bubble_index: number;
        sequence_index: number;
        content: string;
    }>, "many">;
    summary: z.ZodNullable<z.ZodObject<{
        winner_side: z.ZodNullable<z.ZodEnum<["A", "B"]>>;
        summary: z.ZodString;
        reasoning: z.ZodString;
        key_takeaways: z.ZodArray<z.ZodString, "many">;
    }, "strip", z.ZodTypeAny, {
        winner_side: "A" | "B" | null;
        summary: string;
        reasoning: string;
        key_takeaways: string[];
    }, {
        winner_side: "A" | "B" | null;
        summary: string;
        reasoning: string;
        key_takeaways: string[];
    }>>;
}, "strip", z.ZodTypeAny, {
    status: "pending" | "clarifying" | "generating" | "completed" | "failed";
    id: string;
    created_at: string;
    debate_question: string | null;
    criteria: string[];
    candidates: string[];
    messages: {
        id: string;
        created_at: string;
        side: "A" | "B";
        participant_id: string;
        phase: "opening" | "rebuttal" | "closing";
        turn_number: number;
        bubble_index: number;
        sequence_index: number;
        content: string;
    }[];
    summary: {
        winner_side: "A" | "B" | null;
        summary: string;
        reasoning: string;
        key_takeaways: string[];
    } | null;
    topic_input: string;
    error_message: string | null;
    started_at: string | null;
    completed_at: string | null;
    participants: {
        id: string;
        name: string;
        slug: string;
        avatar: string;
        bio: string;
        side: "A" | "B";
        persona_id: string;
    }[];
}, {
    status: "pending" | "clarifying" | "generating" | "completed" | "failed";
    id: string;
    created_at: string;
    debate_question: string | null;
    criteria: string[];
    candidates: string[];
    messages: {
        id: string;
        created_at: string;
        side: "A" | "B";
        participant_id: string;
        phase: "opening" | "rebuttal" | "closing";
        turn_number: number;
        bubble_index: number;
        sequence_index: number;
        content: string;
    }[];
    summary: {
        winner_side: "A" | "B" | null;
        summary: string;
        reasoning: string;
        key_takeaways: string[];
    } | null;
    topic_input: string;
    error_message: string | null;
    started_at: string | null;
    completed_at: string | null;
    participants: {
        id: string;
        name: string;
        slug: string;
        avatar: string;
        bio: string;
        side: "A" | "B";
        persona_id: string;
    }[];
}>;
declare const recentDebateSchema: z.ZodObject<{
    id: z.ZodString;
    topic_input: z.ZodString;
    debate_question: z.ZodNullable<z.ZodString>;
    created_at: z.ZodString;
    participants: z.ZodArray<z.ZodObject<{
        side: z.ZodEnum<["A", "B"]>;
        name: z.ZodString;
        slug: z.ZodString;
        avatar: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        name: string;
        slug: string;
        avatar: string;
        side: "A" | "B";
    }, {
        name: string;
        slug: string;
        avatar: string;
        side: "A" | "B";
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    id: string;
    created_at: string;
    debate_question: string | null;
    topic_input: string;
    participants: {
        name: string;
        slug: string;
        avatar: string;
        side: "A" | "B";
    }[];
}, {
    id: string;
    created_at: string;
    debate_question: string | null;
    topic_input: string;
    participants: {
        name: string;
        slug: string;
        avatar: string;
        side: "A" | "B";
    }[];
}>;
type DebateStatus = z.infer<typeof debateStatusSchema>;
type DebatePhase = z.infer<typeof debatePhaseSchema>;
type ParticipantSide = z.infer<typeof participantSideSchema>;
type Persona = z.infer<typeof personaSchema>;
type TopicClarification = z.infer<typeof topicClarificationSchema>;
type DebateTurnResponse = z.infer<typeof debateTurnResponseSchema>;
type JudgeSummary = z.infer<typeof judgeSummarySchema>;
type CreateDebateInput = z.infer<typeof createDebateInputSchema>;
type DebateParticipant = z.infer<typeof debateParticipantSchema>;
type DebateMessage = z.infer<typeof debateMessageSchema>;
type DebateDetail = z.infer<typeof debateDetailSchema>;
type RecentDebate = z.infer<typeof recentDebateSchema>;

export { type CreateDebateInput, type DebateDetail, type DebateMessage, type DebateParticipant, type DebatePhase, type DebateStatus, type DebateTurnResponse, type JudgeSummary, type ParticipantSide, type Persona, type RecentDebate, type TopicClarification, createDebateInputSchema, debateDetailSchema, debateMessageSchema, debateParticipantSchema, debatePhaseSchema, debateStatusSchema, debateSummaryResponseSchema, debateTurnResponseSchema, judgeSummarySchema, participantSideSchema, personaSchema, recentDebateSchema, topicClarificationSchema };
