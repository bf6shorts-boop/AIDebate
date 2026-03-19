import { readFile } from "node:fs/promises";

import { personaSchema } from "@debate/shared";
import { notInArray, sql } from "drizzle-orm";
import { z } from "zod";

import { db, sql as sqlClient } from "../client";
import { personas } from "../schema";

const personaSeedSchema = z.array(personaSchema);

async function loadSeedFile() {
  const seedPath = new URL("../../../../../personas.seed.json", import.meta.url);
  const raw = await readFile(seedPath, "utf8");
  return personaSeedSchema.parse(JSON.parse(raw));
}

const now = new Date();
const seedPersonas = await loadSeedFile();
const activeSlugs = seedPersonas.map((persona) => persona.slug);

await db
  .insert(personas)
  .values(
    seedPersonas.map((persona) => ({
      name: persona.name,
      slug: persona.slug,
      avatar: persona.avatar,
      bio: persona.bio,
      personality: persona.personality,
      speakingStyle: persona.speaking_style,
      tone: persona.tone,
      beliefs: persona.beliefs,
      argumentStyle: persona.argument_style,
      commonPatterns: persona.common_patterns,
      rules: persona.rules,
      examplePhrases: persona.example_phrases,
      isActive: persona.is_active,
      createdAt: now,
      updatedAt: now,
    })),
  )
  .onConflictDoUpdate({
    target: personas.slug,
    set: {
      name: sql`excluded.name`,
      avatar: sql`excluded.avatar`,
      bio: sql`excluded.bio`,
      personality: sql`excluded.personality`,
      speakingStyle: sql`excluded.speaking_style`,
      tone: sql`excluded.tone`,
      beliefs: sql`excluded.beliefs`,
      argumentStyle: sql`excluded.argument_style`,
      commonPatterns: sql`excluded.common_patterns`,
      rules: sql`excluded.rules`,
      examplePhrases: sql`excluded.example_phrases`,
      isActive: sql`excluded.is_active`,
      updatedAt: sql`excluded.updated_at`,
    },
  });

await db
  .update(personas)
  .set({
    isActive: false,
    updatedAt: now,
  })
  .where(notInArray(personas.slug, activeSlugs));

await sqlClient.end();
