import type {
  CreateDebateInput,
  DebateDetail,
  DebateMessage,
  DebatePhase,
  DebateParticipant,
  DebateTurnResponse,
  JudgeSummary,
  ParticipantSide,
  Persona,
  RecentDebate,
  TopicClarification,
} from "@debate/shared";
import {
  createDebateInputSchema,
  debateTurnResponseSchema,
  judgeSummarySchema,
  topicClarificationSchema,
} from "@debate/shared";
import { and, asc, desc, eq, inArray } from "drizzle-orm";

import { env } from "../../config/env";
import { db } from "../../db/client";
import {
  debateMessages,
  debateParticipants,
  debates,
  debateSummary,
  personas,
} from "../../db/schema";
import { GeminiClient } from "../ai/gemini-client";
import {
  buildClarifierPrompt,
  buildJudgePrompt,
  buildTurnPrompt,
} from "../../prompts/templates";

const geminiClient = new GeminiClient();

type DebateParticipantRow = typeof debateParticipants.$inferSelect;
type PersonaRow = typeof personas.$inferSelect;
type DebateRow = typeof debates.$inferSelect;

const TURN_PLAN: Array<{ side: ParticipantSide; phase: DebatePhase; turnNumber: number }> = [
  { side: "A", phase: "opening", turnNumber: 1 },
  { side: "B", phase: "opening", turnNumber: 2 },
  { side: "A", phase: "rebuttal", turnNumber: 3 },
  { side: "B", phase: "rebuttal", turnNumber: 4 },
  { side: "A", phase: "closing", turnNumber: 5 },
  { side: "B", phase: "closing", turnNumber: 6 },
];

function iso(value: Date | null) {
  return value ? value.toISOString() : null;
}

function mapParticipant(row: DebateParticipantRow): DebateParticipant {
  return {
    id: row.id,
    side: row.side,
    persona_id: row.personaId,
    name: row.name,
    slug: row.slug,
    avatar: row.avatar,
    bio: row.bio,
  };
}

function mapPersona(row: PersonaRow): Persona {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    avatar: row.avatar,
    bio: row.bio,
    personality: row.personality,
    speaking_style: row.speakingStyle,
    tone: row.tone,
    beliefs: row.beliefs,
    argument_style: row.argumentStyle,
    common_patterns: row.commonPatterns,
    rules: row.rules,
    example_phrases: row.examplePhrases,
    is_active: row.isActive,
    created_at: row.createdAt.toISOString(),
    updated_at: row.updatedAt.toISOString(),
  };
}

async function getDebateParticipants(debateId: string) {
  const rows = await db
    .select()
    .from(debateParticipants)
    .where(eq(debateParticipants.debateId, debateId))
    .orderBy(asc(debateParticipants.side));

  return rows;
}

async function getDebateMessages(debateId: string): Promise<DebateMessage[]> {
  const rows = await db
    .select({
      id: debateMessages.id,
      participantId: debateMessages.participantId,
      side: debateParticipants.side,
      phase: debateMessages.phase,
      turnNumber: debateMessages.turnNumber,
      bubbleIndex: debateMessages.bubbleIndex,
      sequenceIndex: debateMessages.sequenceIndex,
      content: debateMessages.content,
      createdAt: debateMessages.createdAt,
    })
    .from(debateMessages)
    .innerJoin(
      debateParticipants,
      eq(debateParticipants.id, debateMessages.participantId),
    )
    .where(eq(debateMessages.debateId, debateId))
    .orderBy(asc(debateMessages.sequenceIndex));

  return rows.map((row) => ({
    id: row.id,
    participant_id: row.participantId,
    side: row.side,
    phase: row.phase,
    turn_number: row.turnNumber,
    bubble_index: row.bubbleIndex,
    sequence_index: row.sequenceIndex,
    content: row.content,
    created_at: row.createdAt.toISOString(),
  }));
}

async function getPersonaRowsForDebate(participantRows: DebateParticipantRow[]) {
  const personaIds = participantRows.map((participant) => participant.personaId);

  const rows = await db
    .select()
    .from(personas)
    .where(inArray(personas.id, personaIds));

  return rows;
}

async function callWithRetry<T>(task: () => Promise<T>) {
  try {
    return await task();
  } catch (error) {
    return await task();
  }
}

export async function createDebate(input: CreateDebateInput) {
  const parsed = createDebateInputSchema.parse(input);

  if (parsed.persona_a_slug === parsed.persona_b_slug) {
    throw new Error("Choose two different personas.");
  }

  const selectedPersonas = await db
    .select()
    .from(personas)
    .where(
      and(
        eq(personas.isActive, true),
        inArray(personas.slug, [parsed.persona_a_slug, parsed.persona_b_slug]),
      ),
    );

  if (selectedPersonas.length !== 2) {
    throw new Error("Both personas must exist.");
  }

  const personaA = selectedPersonas.find((persona) => persona.slug === parsed.persona_a_slug);
  const personaB = selectedPersonas.find((persona) => persona.slug === parsed.persona_b_slug);

  if (!personaA || !personaB) {
    throw new Error("Unable to resolve persona selections.");
  }

  const [debate] = await db
    .insert(debates)
    .values({
      topicInput: parsed.topic,
      status: "pending",
    })
    .returning();

  await db.insert(debateParticipants).values([
    {
      debateId: debate.id,
      personaId: personaA.id,
      side: "A",
      name: personaA.name,
      slug: personaA.slug,
      avatar: personaA.avatar,
      bio: personaA.bio,
    },
    {
      debateId: debate.id,
      personaId: personaB.id,
      side: "B",
      name: personaB.name,
      slug: personaB.slug,
      avatar: personaB.avatar,
      bio: personaB.bio,
    },
  ]);

  void generateDebate(debate.id);

  return {
    id: debate.id,
    status: debate.status,
  };
}

async function storeMessages(input: {
  debateId: string;
  participant: DebateParticipantRow;
  phase: DebatePhase;
  turnNumber: number;
  sequenceStart: number;
  payload: DebateTurnResponse;
}) {
  await db.insert(debateMessages).values(
    input.payload.messages.map((message, index) => ({
      debateId: input.debateId,
      participantId: input.participant.id,
      phase: input.phase,
      turnNumber: input.turnNumber,
      bubbleIndex: index + 1,
      sequenceIndex: input.sequenceStart + index,
      content: message,
    })),
  );
}

async function fetchDebateContext(debateId: string) {
  const [debate] = await db.select().from(debates).where(eq(debates.id, debateId)).limit(1);

  if (!debate) {
    throw new Error("Debate not found.");
  }

  const participantRows = await getDebateParticipants(debateId);
  const personaRows = await getPersonaRowsForDebate(participantRows);

  const personaById = new Map(personaRows.map((row) => [row.id, row]));
  const participantBySide = {
    A: participantRows.find((participant) => participant.side === "A"),
    B: participantRows.find((participant) => participant.side === "B"),
  };

  if (!participantBySide.A || !participantBySide.B) {
    throw new Error("Debate participants are incomplete.");
  }

  const personaA = personaById.get(participantBySide.A.personaId);
  const personaB = personaById.get(participantBySide.B.personaId);

  if (!personaA || !personaB) {
    throw new Error("Persona records are incomplete.");
  }

  return {
    debate,
    participantA: participantBySide.A,
    participantB: participantBySide.B,
    personaA,
    personaB,
  };
}

export async function generateDebate(debateId: string) {
  try {
    await db
      .update(debates)
      .set({
        status: "clarifying",
        startedAt: new Date(),
        errorMessage: null,
      })
      .where(eq(debates.id, debateId));

    const context = await fetchDebateContext(debateId);

    const clarification = await callWithRetry(() =>
      geminiClient.generateJson<TopicClarification>({
        prompt: buildClarifierPrompt(context.debate.topicInput),
        schema: topicClarificationSchema,
        model: env.GEMINI_MODEL_CLARIFIER,
      }),
    );

    await db
      .update(debates)
      .set({
        debateQuestion: clarification.debate_question,
        criteria: clarification.criteria,
        candidates: clarification.candidates,
        status: "generating",
      })
      .where(eq(debates.id, debateId));

    let sequenceIndex = 1;

    for (const turn of TURN_PLAN) {
      const transcript = await getDebateMessages(debateId);
      const activeParticipant = turn.side === "A" ? context.participantA : context.participantB;
      const activePersona = turn.side === "A" ? mapPersona(context.personaA) : mapPersona(context.personaB);
      const opponentPersona = turn.side === "A" ? mapPersona(context.personaB) : mapPersona(context.personaA);

      const payload = await callWithRetry(() =>
        geminiClient.generateJson<DebateTurnResponse>({
          prompt: buildTurnPrompt({
            topic: context.debate.topicInput,
            clarification,
            activePersona,
            activeSide: turn.side,
            opponentPersona,
            phase: turn.phase,
            transcript,
          }),
          schema: debateTurnResponseSchema,
          model: env.GEMINI_MODEL_DEBATE,
        }),
      );

      await storeMessages({
        debateId,
        participant: activeParticipant,
        phase: turn.phase,
        turnNumber: turn.turnNumber,
        sequenceStart: sequenceIndex,
        payload,
      });

      sequenceIndex += payload.messages.length;
    }

    const finalTranscript = await getDebateMessages(debateId);
    const judge = await callWithRetry(() =>
      geminiClient.generateJson<JudgeSummary>({
        prompt: buildJudgePrompt({
          topic: context.debate.topicInput,
          clarification,
          personaA: mapPersona(context.personaA),
          personaB: mapPersona(context.personaB),
          transcript: finalTranscript,
        }),
        schema: judgeSummarySchema,
        model: env.GEMINI_MODEL_JUDGE,
      }),
    );

    await db.insert(debateSummary).values({
      debateId,
      winnerSide: judge.winner_side,
      summary: judge.summary,
      reasoning: judge.reasoning,
      keyTakeaways: judge.key_takeaways,
    });

    await db
      .update(debates)
      .set({
        status: "completed",
        completedAt: new Date(),
      })
      .where(eq(debates.id, debateId));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown generation error.";

    await db
      .update(debates)
      .set({
        status: "failed",
        errorMessage: message,
        completedAt: new Date(),
      })
      .where(eq(debates.id, debateId));
  }
}

export async function getDebateDetail(debateId: string): Promise<DebateDetail | null> {
  const [debate] = await db.select().from(debates).where(eq(debates.id, debateId)).limit(1);

  if (!debate) {
    return null;
  }

  const participants = (await getDebateParticipants(debateId)).map(mapParticipant);
  const messages = await getDebateMessages(debateId);
  const [summary] = await db
    .select()
    .from(debateSummary)
    .where(eq(debateSummary.debateId, debateId))
    .limit(1);

  return {
    id: debate.id,
    topic_input: debate.topicInput,
    debate_question: debate.debateQuestion,
    criteria: debate.criteria,
    candidates: debate.candidates,
    status: debate.status,
    error_message: debate.errorMessage,
    created_at: debate.createdAt.toISOString(),
    started_at: iso(debate.startedAt),
    completed_at: iso(debate.completedAt),
    participants,
    messages,
    summary: summary
      ? {
          winner_side: summary.winnerSide,
          summary: summary.summary,
          reasoning: summary.reasoning,
          key_takeaways: summary.keyTakeaways,
        }
      : null,
  };
}

export async function listRecentDebates(): Promise<RecentDebate[]> {
  const rows = await db
    .select()
    .from(debates)
    .where(eq(debates.status, "completed"))
    .orderBy(desc(debates.createdAt))
    .limit(12);

  if (rows.length === 0) {
    return [];
  }

  const debateIds = rows.map((row) => row.id);
  const participantRows = await db
    .select()
    .from(debateParticipants)
    .where(inArray(debateParticipants.debateId, debateIds))
    .orderBy(asc(debateParticipants.side));

  const grouped = new Map<string, DebateParticipantRow[]>();

  for (const participant of participantRows) {
    grouped.set(participant.debateId, [...(grouped.get(participant.debateId) ?? []), participant]);
  }

  return rows.map((debate) => ({
    id: debate.id,
    topic_input: debate.topicInput,
    debate_question: debate.debateQuestion,
    created_at: debate.createdAt.toISOString(),
    participants: (grouped.get(debate.id) ?? []).map((participant) => ({
      side: participant.side,
      name: participant.name,
      slug: participant.slug,
      avatar: participant.avatar,
    })),
  }));
}
