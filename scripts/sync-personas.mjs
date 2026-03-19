#!/usr/bin/env node

import { readdir, readFile, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const outputPath = path.join(projectRoot, "personas.seed.json");
const avatarDir = path.join(projectRoot, "apps", "web", "public", "avatars");
const ignoredFiles = new Set(["Conversation.txt"]);
const requiredStringFields = [
  "name",
  "bio",
  "personality",
  "speaking_style",
  "tone",
  "argument_style",
];
const requiredArrayFields = ["beliefs", "common_patterns", "rules", "example_phrases"];

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function assertNonEmptyString(value, label, fileName) {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`${fileName}: "${label}" must be a non-empty string.`);
  }
}

function assertStringArray(value, label, fileName) {
  if (!Array.isArray(value) || value.length === 0 || value.some((item) => typeof item !== "string" || item.trim().length === 0)) {
    throw new Error(`${fileName}: "${label}" must be a non-empty array of strings.`);
  }
}

async function assertAvatarExists(avatarPath, fileName) {
  const absolutePath = path.join(projectRoot, "apps", "web", "public", avatarPath.replace(/^\//, ""));
  try {
    await access(absolutePath);
  } catch {
    throw new Error(`${fileName}: avatar asset not found at ${avatarPath}.`);
  }
}

async function loadPersonaFromFile(fileName) {
  const absolutePath = path.join(projectRoot, fileName);
  const raw = await readFile(absolutePath, "utf8");
  const parsed = JSON.parse(raw);

  for (const field of requiredStringFields) {
    assertNonEmptyString(parsed[field], field, fileName);
  }

  for (const field of requiredArrayFields) {
    assertStringArray(parsed[field], field, fileName);
  }

  const slug = slugify(parsed.name);
  if (!slug) {
    throw new Error(`${fileName}: could not derive a slug from "${parsed.name}".`);
  }

  const avatar = `/avatars/${slug}.svg`;
  await assertAvatarExists(avatar, fileName);

  return {
    name: parsed.name.trim(),
    slug,
    avatar,
    bio: parsed.bio.trim(),
    personality: parsed.personality.trim(),
    speaking_style: parsed.speaking_style.trim(),
    tone: parsed.tone.trim(),
    beliefs: parsed.beliefs.map((item) => item.trim()),
    argument_style: parsed.argument_style.trim(),
    common_patterns: parsed.common_patterns.map((item) => item.trim()),
    rules: parsed.rules.map((item) => item.trim()),
    example_phrases: parsed.example_phrases.map((item) => item.trim()),
    is_active: true,
  };
}

async function main() {
  const entries = await readdir(projectRoot, { withFileTypes: true });
  const personaFiles = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".txt") && !ignoredFiles.has(entry.name))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));

  if (personaFiles.length === 0) {
    throw new Error("No persona .txt files were found in the project root.");
  }

  const personas = [];
  const seenSlugs = new Set();

  for (const fileName of personaFiles) {
    const persona = await loadPersonaFromFile(fileName);
    if (seenSlugs.has(persona.slug)) {
      throw new Error(`${fileName}: duplicate slug "${persona.slug}".`);
    }

    seenSlugs.add(persona.slug);
    personas.push(persona);
  }

  personas.sort((a, b) => a.name.localeCompare(b.name));
  await writeFile(outputPath, `${JSON.stringify(personas, null, 2)}\n`, "utf8");

  console.log(`Synced ${personas.length} personas to ${path.relative(projectRoot, outputPath)}.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
