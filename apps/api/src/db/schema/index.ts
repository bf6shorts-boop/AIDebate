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
  uuid,
} from "drizzle-orm/pg-core";

export const debateStatusEnum = pgEnum("debate_status", [
  "pending",
  "clarifying",
  "generating",
  "completed",
  "failed",
]);

export const participantSideEnum = pgEnum("participant_side", ["A", "B"]);

export const debatePhaseEnum = pgEnum("debate_phase", [
  "opening",
  "rebuttal",
  "closing",
]);

export const personas = pgTable(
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
    beliefs: jsonb("beliefs").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    argumentStyle: text("argument_style").notNull(),
    commonPatterns: jsonb("common_patterns")
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    rules: jsonb("rules").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    examplePhrases: jsonb("example_phrases")
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    slugIdx: uniqueIndex("personas_slug_idx").on(table.slug),
  }),
);

export const debates = pgTable(
  "debates",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    topicInput: text("topic_input").notNull(),
    debateQuestion: text("debate_question"),
    criteria: jsonb("criteria").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    candidates: jsonb("candidates").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    status: debateStatusEnum("status").notNull().default("pending"),
    errorMessage: text("error_message"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    startedAt: timestamp("started_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (table) => ({
    statusCreatedIdx: index("debates_status_created_idx").on(
      table.status,
      table.createdAt,
    ),
  }),
);

export const debateParticipants = pgTable(
  "debate_participants",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    debateId: uuid("debate_id")
      .notNull()
      .references(() => debates.id, { onDelete: "cascade" }),
    personaId: uuid("persona_id")
      .notNull()
      .references(() => personas.id, { onDelete: "restrict" }),
    side: participantSideEnum("side").notNull(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    avatar: text("avatar").notNull(),
    bio: text("bio").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    debateSideIdx: uniqueIndex("debate_participants_debate_side_idx").on(
      table.debateId,
      table.side,
    ),
    debateIdx: index("debate_participants_debate_idx").on(table.debateId),
  }),
);

export const debateMessages = pgTable(
  "debate_messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    debateId: uuid("debate_id")
      .notNull()
      .references(() => debates.id, { onDelete: "cascade" }),
    participantId: uuid("participant_id")
      .notNull()
      .references(() => debateParticipants.id, { onDelete: "cascade" }),
    phase: debatePhaseEnum("phase").notNull(),
    turnNumber: integer("turn_number").notNull(),
    bubbleIndex: integer("bubble_index").notNull(),
    sequenceIndex: integer("sequence_index").notNull(),
    content: text("content").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    debateSequenceIdx: index("debate_messages_debate_sequence_idx").on(
      table.debateId,
      table.sequenceIndex,
    ),
  }),
);

export const debateSummary = pgTable("debate_summary", {
  id: uuid("id").defaultRandom().primaryKey(),
  debateId: uuid("debate_id")
    .notNull()
    .references(() => debates.id, { onDelete: "cascade" })
    .unique(),
  winnerSide: participantSideEnum("winner_side"),
  summary: text("summary").notNull(),
  reasoning: text("reasoning").notNull(),
  keyTakeaways: jsonb("key_takeaways")
    .$type<string[]>()
    .notNull()
    .default(sql`'[]'::jsonb`),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const debateRelations = relations(debates, ({ many, one }) => ({
  participants: many(debateParticipants),
  messages: many(debateMessages),
  summary: one(debateSummary, {
    fields: [debates.id],
    references: [debateSummary.debateId],
  }),
}));

export const participantRelations = relations(debateParticipants, ({ one, many }) => ({
  debate: one(debates, {
    fields: [debateParticipants.debateId],
    references: [debates.id],
  }),
  persona: one(personas, {
    fields: [debateParticipants.personaId],
    references: [personas.id],
  }),
  messages: many(debateMessages),
}));

export const messageRelations = relations(debateMessages, ({ one }) => ({
  debate: one(debates, {
    fields: [debateMessages.debateId],
    references: [debates.id],
  }),
  participant: one(debateParticipants, {
    fields: [debateMessages.participantId],
    references: [debateParticipants.id],
  }),
}));
