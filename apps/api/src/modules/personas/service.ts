import type { Persona } from "@debate/shared";
import { asc, eq } from "drizzle-orm";

import { db } from "../../db/client";
import { personas } from "../../db/schema";

function mapPersona(row: typeof personas.$inferSelect): Persona {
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

export async function listActivePersonas() {
  const rows = await db
    .select()
    .from(personas)
    .where(eq(personas.isActive, true))
    .orderBy(asc(personas.name));

  return rows.map(mapPersona);
}
