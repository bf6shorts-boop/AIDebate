var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/config/env.ts
import { config } from "dotenv";
import { z } from "zod";
config({ path: process.env.ENV_FILE ?? "../../.env" });
config();
var envSchema = z.object({
  DATABASE_URL: z.string().url(),
  API_PORT: z.coerce.number().int().positive().default(4e3),
  API_HOST: z.string().default("0.0.0.0"),
  APP_BASE_URL: z.string().url().default("http://localhost:4000"),
  WEB_BASE_URL: z.string().url().default("http://localhost:3000"),
  GEMINI_API_KEY: z.string().min(1),
  GEMINI_MODEL_CLARIFIER: z.string().default("gemini-2.5-flash"),
  GEMINI_MODEL_DEBATE: z.string().default("gemini-2.5-flash"),
  GEMINI_MODEL_JUDGE: z.string().default("gemini-2.5-flash")
});
var env = envSchema.parse(process.env);

// src/server/app.ts
import cors from "@fastify/cors";
import Fastify from "fastify";

// src/routes/debates.ts
import { createDebateInputSchema as createDebateInputSchema2 } from "@debate/shared";
import { z as z2 } from "zod";

// src/modules/debates/service.ts
import {
  createDebateInputSchema,
  debateTurnResponseSchema,
  judgeSummarySchema,
  topicClarificationSchema
} from "@debate/shared";
import { and, asc, desc, eq, inArray } from "drizzle-orm";

// src/db/client.ts
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

// src/db/schema/index.ts
var schema_exports = {};
__export(schema_exports, {
  debateMessages: () => debateMessages,
  debateParticipants: () => debateParticipants,
  debatePhaseEnum: () => debatePhaseEnum,
  debateRelations: () => debateRelations,
  debateStatusEnum: () => debateStatusEnum,
  debateSummary: () => debateSummary,
  debates: () => debates,
  messageRelations: () => messageRelations,
  participantRelations: () => participantRelations,
  participantSideEnum: () => participantSideEnum,
  personas: () => personas
});
import { relations, sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid
} from "drizzle-orm/pg-core";
var debateStatusEnum = pgEnum("debate_status", [
  "pending",
  "clarifying",
  "generating",
  "completed",
  "failed"
]);
var participantSideEnum = pgEnum("participant_side", ["A", "B"]);
var debatePhaseEnum = pgEnum("debate_phase", [
  "opening",
  "rebuttal",
  "closing"
]);
var personas = pgTable(
  "personas",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    avatar: text("avatar").notNull(),
    bio: text("bio").notNull(),
    personality: text("personality").notNull(),
    speakingStyle: text("speaking_style").notNull(),
    tone: text("tone").notNull(),
    beliefs: jsonb("beliefs").$type().notNull().default(sql`'[]'::jsonb`),
    argumentStyle: text("argument_style").notNull(),
    commonPatterns: jsonb("common_patterns").$type().notNull().default(sql`'[]'::jsonb`),
    rules: jsonb("rules").$type().notNull().default(sql`'[]'::jsonb`),
    examplePhrases: jsonb("example_phrases").$type().notNull().default(sql`'[]'::jsonb`),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
  },
  (table) => ({
    slugIdx: uniqueIndex("personas_slug_idx").on(table.slug)
  })
);
var debates = pgTable(
  "debates",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    topicInput: text("topic_input").notNull(),
    debateQuestion: text("debate_question"),
    criteria: jsonb("criteria").$type().notNull().default(sql`'[]'::jsonb`),
    candidates: jsonb("candidates").$type().notNull().default(sql`'[]'::jsonb`),
    status: debateStatusEnum("status").notNull().default("pending"),
    errorMessage: text("error_message"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    startedAt: timestamp("started_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true })
  },
  (table) => ({
    statusCreatedIdx: index("debates_status_created_idx").on(
      table.status,
      table.createdAt
    )
  })
);
var debateParticipants = pgTable(
  "debate_participants",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    debateId: uuid("debate_id").notNull().references(() => debates.id, { onDelete: "cascade" }),
    personaId: uuid("persona_id").notNull().references(() => personas.id, { onDelete: "restrict" }),
    side: participantSideEnum("side").notNull(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    avatar: text("avatar").notNull(),
    bio: text("bio").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (table) => ({
    debateSideIdx: uniqueIndex("debate_participants_debate_side_idx").on(
      table.debateId,
      table.side
    ),
    debateIdx: index("debate_participants_debate_idx").on(table.debateId)
  })
);
var debateMessages = pgTable(
  "debate_messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    debateId: uuid("debate_id").notNull().references(() => debates.id, { onDelete: "cascade" }),
    participantId: uuid("participant_id").notNull().references(() => debateParticipants.id, { onDelete: "cascade" }),
    phase: debatePhaseEnum("phase").notNull(),
    turnNumber: integer("turn_number").notNull(),
    bubbleIndex: integer("bubble_index").notNull(),
    sequenceIndex: integer("sequence_index").notNull(),
    content: text("content").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (table) => ({
    debateSequenceIdx: index("debate_messages_debate_sequence_idx").on(
      table.debateId,
      table.sequenceIndex
    )
  })
);
var debateSummary = pgTable("debate_summary", {
  id: uuid("id").defaultRandom().primaryKey(),
  debateId: uuid("debate_id").notNull().references(() => debates.id, { onDelete: "cascade" }).unique(),
  winnerSide: participantSideEnum("winner_side"),
  summary: text("summary").notNull(),
  reasoning: text("reasoning").notNull(),
  keyTakeaways: jsonb("key_takeaways").$type().notNull().default(sql`'[]'::jsonb`),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
});
var debateRelations = relations(debates, ({ many, one }) => ({
  participants: many(debateParticipants),
  messages: many(debateMessages),
  summary: one(debateSummary, {
    fields: [debates.id],
    references: [debateSummary.debateId]
  })
}));
var participantRelations = relations(debateParticipants, ({ one, many }) => ({
  debate: one(debates, {
    fields: [debateParticipants.debateId],
    references: [debates.id]
  }),
  persona: one(personas, {
    fields: [debateParticipants.personaId],
    references: [personas.id]
  }),
  messages: many(debateMessages)
}));
var messageRelations = relations(debateMessages, ({ one }) => ({
  debate: one(debates, {
    fields: [debateMessages.debateId],
    references: [debates.id]
  }),
  participant: one(debateParticipants, {
    fields: [debateMessages.participantId],
    references: [debateParticipants.id]
  })
}));

// src/db/client.ts
var sql2 = postgres(env.DATABASE_URL, {
  max: 10
});
var db = drizzle(sql2, { schema: schema_exports });

// src/modules/ai/gemini-client.ts
var GeminiClient = class {
  async generateJson({
    prompt,
    schema,
    model
  }) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }]
            }
          ],
          generationConfig: {
            temperature: 0.8,
            responseMimeType: "application/json"
          }
        })
      }
    );
    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`Gemini request failed: ${response.status} ${errorBody}`);
    }
    const payload = await response.json();
    const text2 = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("");
    if (!text2) {
      throw new Error("Gemini returned an empty response.");
    }
    const parsed = JSON.parse(text2);
    return schema.parse(parsed);
  }
};

// src/prompts/templates.ts
function bulletList(items) {
  return items.map((item) => `- ${item}`).join("\n");
}
function formatPersonaProfile(persona, side) {
  return `
Side ${side}: ${persona.name}
Identity and background:
- Bio: ${persona.bio}

How this persona thinks:
- Personality: ${persona.personality}
- Core beliefs:
${bulletList(persona.beliefs)}

How this persona sounds:
- Speaking style: ${persona.speaking_style}
- Tone: ${persona.tone}
- Signature phrases to borrow sparingly:
${bulletList(persona.example_phrases)}

How this persona argues:
- Argument style: ${persona.argument_style}
- Common patterns:
${bulletList(persona.common_patterns)}

Hard behavioral rules:
${bulletList(persona.rules)}
  `.trim();
}
function formatOpponentProfile(persona, side) {
  return `
Side ${side}: ${persona.name}
- Bio: ${persona.bio}
- Personality: ${persona.personality}
- Speaking style: ${persona.speaking_style}
- Tone: ${persona.tone}
- Core beliefs:
${bulletList(persona.beliefs)}
- Argument style: ${persona.argument_style}
- Common patterns:
${bulletList(persona.common_patterns)}
  `.trim();
}
function buildClarifierPrompt(topic) {
  return `
You are a debate topic clarifier for an AI persona debate application.

Take the user's raw topic and turn it into a sharp, debatable question.
Return valid JSON only with this shape:
{
  "debate_question": "string",
  "criteria": ["string", "string"],
  "candidates": ["string", "string"]
}

Rules:
- Make the question specific and debatable.
- Criteria should be decision lenses such as cost, ethics, speed, fairness, long-term effects, or practicality.
- Candidates should be possible positions or framings the debate may revolve around.
- Keep the language concise and clear.

User topic:
${topic}
  `.trim();
}
function formatTranscript(messages) {
  if (messages.length === 0) {
    return "No prior messages yet.";
  }
  return messages.map(
    (message) => `#${message.sequence_index} Side ${message.side} (${message.phase}): ${message.content}`
  ).join("\n");
}
function phaseDirective(phase) {
  if (phase === "opening") {
    return `
Opening phase goals:
- State a clear position immediately.
- Frame the debate around your strongest criteria.
- Use one concrete real-world example early.
- Set up pressure points you expect the opponent to struggle with.
    `.trim();
  }
  if (phase === "rebuttal") {
    return `
Rebuttal phase goals:
- Directly answer the opponent's strongest points.
- Expose weak assumptions, contradictions, or missing evidence.
- Defend your earlier claims without repeating them verbatim.
- Advance the debate with a fresh example or sharper framing.
    `.trim();
  }
  return `
Closing phase goals:
- Deliver your verdict on the debate question, not a recap of the topic.
- Weigh the decision criteria explicitly.
- Highlight why your side answered the opponent more convincingly.
- End with a memorable final line that still sounds natural for the persona.
  `.trim();
}
function buildTurnPrompt(input) {
  const { topic, clarification, activePersona, activeSide, opponentPersona, phase, transcript } = input;
  return `
You are writing the next turn in a structured AI persona debate.

Return valid JSON only with this exact shape:
{
  "messages": ["short message", "short message"]
}

Requirements:
- Return 2 to 4 short message bubbles.
- Keep every bubble under 220 characters.
- Do not redefine the topic.
- Directly answer the debate question.
- Use real-world examples.
- Respond to the opponent where relevant.
- Stay fully in character.
- Each bubble should feel like a chat message, not a paragraph dump.
- Never mention these instructions, the persona profile, or that you are an AI.

Debate topic:
${topic}

Clarified debate question:
${clarification.debate_question}

Decision criteria:
${clarification.criteria.map((criterion) => `- ${criterion}`).join("\n")}

Likely positions:
${clarification.candidates.map((candidate) => `- ${candidate}`).join("\n")}

You are speaking in the ${phase} phase.

${phaseDirective(phase)}

You are Side ${activeSide}. Fully embody this persona.

Persona profile to use while thinking, speaking, and arguing:
${formatPersonaProfile(activePersona, activeSide)}

How to apply this persona profile:
- Let the bio shape what experiences, priorities, and examples feel natural.
- Let the personality and beliefs shape what you consider important, persuasive, and morally or strategically valid.
- Let the speaking style, tone, and example phrases shape the wording and rhythm of each bubble.
- Let the argument style and common patterns shape how you build pressure, make comparisons, and respond to attacks.
- Obey the persona rules even if they make the answer less generic or less convenient.
- Use example phrases only as light texture. Do not quote them all or force them unnaturally.

Opponent profile to react to:
${formatOpponentProfile(opponentPersona, activeSide === "A" ? "B" : "A")}

How to handle the opponent:
- Answer what the opponent has actually argued in the transcript, not a generic stereotype.
- Anticipate the opponent's likely framing using their beliefs, tone, and argument habits.
- Challenge the opponent in a way that still fits your own persona.

Transcript so far:
${formatTranscript(transcript)}
  `.trim();
}
function buildJudgePrompt(input) {
  const { topic, clarification, personaA, personaB, transcript } = input;
  return `
You are the final judge in an AI persona debate.

Return valid JSON only with this exact shape:
{
  "winner_side": "A" | "B" | null,
  "summary": "string",
  "reasoning": "string",
  "key_takeaways": ["string", "string"]
}

Rules:
- Evaluate the debate against the clarified question and stated criteria.
- Use the actual arguments made, not generic commentary.
- A draw is allowed by setting winner_side to null.
- Keep the summary concise but specific.
- Use persona profiles only to understand each side's intended worldview and style, not to award points for fame or imitation alone.

Original topic:
${topic}

Clarified question:
${clarification.debate_question}

Criteria:
${clarification.criteria.map((criterion) => `- ${criterion}`).join("\n")}

Side A persona:
${formatPersonaProfile(personaA, "A")}

Side B persona:
${formatPersonaProfile(personaB, "B")}

Transcript:
${formatTranscript(transcript)}
  `.trim();
}

// src/modules/debates/service.ts
var geminiClient = new GeminiClient();
var TURN_PLAN = [
  { side: "A", phase: "opening", turnNumber: 1 },
  { side: "B", phase: "opening", turnNumber: 2 },
  { side: "A", phase: "rebuttal", turnNumber: 3 },
  { side: "B", phase: "rebuttal", turnNumber: 4 },
  { side: "A", phase: "closing", turnNumber: 5 },
  { side: "B", phase: "closing", turnNumber: 6 }
];
function iso(value) {
  return value ? value.toISOString() : null;
}
function mapParticipant(row) {
  return {
    id: row.id,
    side: row.side,
    persona_id: row.personaId,
    name: row.name,
    slug: row.slug,
    avatar: row.avatar,
    bio: row.bio
  };
}
function mapPersona(row) {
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
    updated_at: row.updatedAt.toISOString()
  };
}
async function getDebateParticipants(debateId) {
  const rows = await db.select().from(debateParticipants).where(eq(debateParticipants.debateId, debateId)).orderBy(asc(debateParticipants.side));
  return rows;
}
async function getDebateMessages(debateId) {
  const rows = await db.select({
    id: debateMessages.id,
    participantId: debateMessages.participantId,
    side: debateParticipants.side,
    phase: debateMessages.phase,
    turnNumber: debateMessages.turnNumber,
    bubbleIndex: debateMessages.bubbleIndex,
    sequenceIndex: debateMessages.sequenceIndex,
    content: debateMessages.content,
    createdAt: debateMessages.createdAt
  }).from(debateMessages).innerJoin(
    debateParticipants,
    eq(debateParticipants.id, debateMessages.participantId)
  ).where(eq(debateMessages.debateId, debateId)).orderBy(asc(debateMessages.sequenceIndex));
  return rows.map((row) => ({
    id: row.id,
    participant_id: row.participantId,
    side: row.side,
    phase: row.phase,
    turn_number: row.turnNumber,
    bubble_index: row.bubbleIndex,
    sequence_index: row.sequenceIndex,
    content: row.content,
    created_at: row.createdAt.toISOString()
  }));
}
async function getPersonaRowsForDebate(participantRows) {
  const personaIds = participantRows.map((participant) => participant.personaId);
  const rows = await db.select().from(personas).where(inArray(personas.id, personaIds));
  return rows;
}
async function callWithRetry(task) {
  try {
    return await task();
  } catch (error) {
    return await task();
  }
}
async function createDebate(input) {
  const parsed = createDebateInputSchema.parse(input);
  if (parsed.persona_a_slug === parsed.persona_b_slug) {
    throw new Error("Choose two different personas.");
  }
  const selectedPersonas = await db.select().from(personas).where(
    and(
      eq(personas.isActive, true),
      inArray(personas.slug, [parsed.persona_a_slug, parsed.persona_b_slug])
    )
  );
  if (selectedPersonas.length !== 2) {
    throw new Error("Both personas must exist.");
  }
  const personaA = selectedPersonas.find((persona) => persona.slug === parsed.persona_a_slug);
  const personaB = selectedPersonas.find((persona) => persona.slug === parsed.persona_b_slug);
  if (!personaA || !personaB) {
    throw new Error("Unable to resolve persona selections.");
  }
  const [debate] = await db.insert(debates).values({
    topicInput: parsed.topic,
    status: "pending"
  }).returning();
  await db.insert(debateParticipants).values([
    {
      debateId: debate.id,
      personaId: personaA.id,
      side: "A",
      name: personaA.name,
      slug: personaA.slug,
      avatar: personaA.avatar,
      bio: personaA.bio
    },
    {
      debateId: debate.id,
      personaId: personaB.id,
      side: "B",
      name: personaB.name,
      slug: personaB.slug,
      avatar: personaB.avatar,
      bio: personaB.bio
    }
  ]);
  void generateDebate(debate.id);
  return {
    id: debate.id,
    status: debate.status
  };
}
async function storeMessages(input) {
  await db.insert(debateMessages).values(
    input.payload.messages.map((message, index2) => ({
      debateId: input.debateId,
      participantId: input.participant.id,
      phase: input.phase,
      turnNumber: input.turnNumber,
      bubbleIndex: index2 + 1,
      sequenceIndex: input.sequenceStart + index2,
      content: message
    }))
  );
}
async function fetchDebateContext(debateId) {
  const [debate] = await db.select().from(debates).where(eq(debates.id, debateId)).limit(1);
  if (!debate) {
    throw new Error("Debate not found.");
  }
  const participantRows = await getDebateParticipants(debateId);
  const personaRows = await getPersonaRowsForDebate(participantRows);
  const personaById = new Map(personaRows.map((row) => [row.id, row]));
  const participantBySide = {
    A: participantRows.find((participant) => participant.side === "A"),
    B: participantRows.find((participant) => participant.side === "B")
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
    personaB
  };
}
async function generateDebate(debateId) {
  try {
    await db.update(debates).set({
      status: "clarifying",
      startedAt: /* @__PURE__ */ new Date(),
      errorMessage: null
    }).where(eq(debates.id, debateId));
    const context = await fetchDebateContext(debateId);
    const clarification = await callWithRetry(
      () => geminiClient.generateJson({
        prompt: buildClarifierPrompt(context.debate.topicInput),
        schema: topicClarificationSchema,
        model: env.GEMINI_MODEL_CLARIFIER
      })
    );
    await db.update(debates).set({
      debateQuestion: clarification.debate_question,
      criteria: clarification.criteria,
      candidates: clarification.candidates,
      status: "generating"
    }).where(eq(debates.id, debateId));
    let sequenceIndex = 1;
    for (const turn of TURN_PLAN) {
      const transcript = await getDebateMessages(debateId);
      const activeParticipant = turn.side === "A" ? context.participantA : context.participantB;
      const activePersona = turn.side === "A" ? mapPersona(context.personaA) : mapPersona(context.personaB);
      const opponentPersona = turn.side === "A" ? mapPersona(context.personaB) : mapPersona(context.personaA);
      const payload = await callWithRetry(
        () => geminiClient.generateJson({
          prompt: buildTurnPrompt({
            topic: context.debate.topicInput,
            clarification,
            activePersona,
            activeSide: turn.side,
            opponentPersona,
            phase: turn.phase,
            transcript
          }),
          schema: debateTurnResponseSchema,
          model: env.GEMINI_MODEL_DEBATE
        })
      );
      await storeMessages({
        debateId,
        participant: activeParticipant,
        phase: turn.phase,
        turnNumber: turn.turnNumber,
        sequenceStart: sequenceIndex,
        payload
      });
      sequenceIndex += payload.messages.length;
    }
    const finalTranscript = await getDebateMessages(debateId);
    const judge = await callWithRetry(
      () => geminiClient.generateJson({
        prompt: buildJudgePrompt({
          topic: context.debate.topicInput,
          clarification,
          personaA: mapPersona(context.personaA),
          personaB: mapPersona(context.personaB),
          transcript: finalTranscript
        }),
        schema: judgeSummarySchema,
        model: env.GEMINI_MODEL_JUDGE
      })
    );
    await db.insert(debateSummary).values({
      debateId,
      winnerSide: judge.winner_side,
      summary: judge.summary,
      reasoning: judge.reasoning,
      keyTakeaways: judge.key_takeaways
    });
    await db.update(debates).set({
      status: "completed",
      completedAt: /* @__PURE__ */ new Date()
    }).where(eq(debates.id, debateId));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown generation error.";
    await db.update(debates).set({
      status: "failed",
      errorMessage: message,
      completedAt: /* @__PURE__ */ new Date()
    }).where(eq(debates.id, debateId));
  }
}
async function getDebateDetail(debateId) {
  const [debate] = await db.select().from(debates).where(eq(debates.id, debateId)).limit(1);
  if (!debate) {
    return null;
  }
  const participants = (await getDebateParticipants(debateId)).map(mapParticipant);
  const messages = await getDebateMessages(debateId);
  const [summary] = await db.select().from(debateSummary).where(eq(debateSummary.debateId, debateId)).limit(1);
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
    summary: summary ? {
      winner_side: summary.winnerSide,
      summary: summary.summary,
      reasoning: summary.reasoning,
      key_takeaways: summary.keyTakeaways
    } : null
  };
}
async function listRecentDebates() {
  const rows = await db.select().from(debates).where(eq(debates.status, "completed")).orderBy(desc(debates.createdAt)).limit(12);
  if (rows.length === 0) {
    return [];
  }
  const debateIds = rows.map((row) => row.id);
  const participantRows = await db.select().from(debateParticipants).where(inArray(debateParticipants.debateId, debateIds)).orderBy(asc(debateParticipants.side));
  const grouped = /* @__PURE__ */ new Map();
  for (const participant of participantRows) {
    grouped.set(participant.debateId, [...grouped.get(participant.debateId) ?? [], participant]);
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
      avatar: participant.avatar
    }))
  }));
}

// src/routes/debates.ts
var paramsSchema = z2.object({
  id: z2.string().uuid()
});
async function debatesRoutes(app2) {
  app2.get("/debates/recent", async () => {
    return {
      debates: await listRecentDebates()
    };
  });
  app2.get("/debates/:id", async (request, reply) => {
    const params = paramsSchema.parse(request.params);
    const debate = await getDebateDetail(params.id);
    if (!debate) {
      return reply.code(404).send({
        message: "Debate not found."
      });
    }
    return {
      debate
    };
  });
  app2.post("/debates", async (request, reply) => {
    try {
      const body = createDebateInputSchema2.parse(request.body);
      const debate = await createDebate(body);
      return reply.code(202).send({ debate });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Invalid request.";
      return reply.code(400).send({
        message
      });
    }
  });
}

// src/modules/personas/service.ts
import { asc as asc2, eq as eq2 } from "drizzle-orm";
function mapPersona2(row) {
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
    updated_at: row.updatedAt.toISOString()
  };
}
async function listActivePersonas() {
  const rows = await db.select().from(personas).where(eq2(personas.isActive, true)).orderBy(asc2(personas.name));
  return rows.map(mapPersona2);
}

// src/routes/personas.ts
async function personasRoutes(app2) {
  app2.get("/personas", async () => {
    return {
      personas: await listActivePersonas()
    };
  });
}

// src/server/app.ts
function buildApp() {
  const app2 = Fastify({
    logger: true
  });
  app2.register(cors, {
    origin: [env.WEB_BASE_URL]
  });
  app2.get("/health", async () => ({
    ok: true
  }));
  app2.register(personasRoutes, { prefix: "/api" });
  app2.register(debatesRoutes, { prefix: "/api" });
  app2.setErrorHandler((error, _request, reply) => {
    app2.log.error(error);
    reply.status(500).send({
      message: "Internal server error."
    });
  });
  return app2;
}

// src/index.ts
var app = buildApp();
try {
  await app.listen({
    host: env.API_HOST,
    port: env.API_PORT
  });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
