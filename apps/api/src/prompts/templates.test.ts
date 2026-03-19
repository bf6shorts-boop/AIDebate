import { describe, expect, it } from "vitest";

import type { DebateMessage, Persona, TopicClarification } from "@debate/shared";

import { buildJudgePrompt, buildTurnPrompt } from "./templates";

const persona: Persona = {
  id: "11111111-1111-1111-1111-111111111111",
  name: "Ada Lovelace",
  slug: "ada-lovelace",
  avatar: "/avatars/ada-lovelace.svg",
  bio: "Mathematician and computing pioneer.",
  personality: "Imaginative, rigorous, and future-oriented.",
  speaking_style: "Precise, elegant, and reflective.",
  tone: "curious, composed, intellectual",
  beliefs: [
    "Computation can model ideas as well as numbers",
    "Imagination matters in science",
  ],
  argument_style: "Builds from technical clarity into broader implications.",
  common_patterns: [
    "Defines terms carefully before expanding the frame",
    "Connects engineering details to larger meaning",
  ],
  rules: [
    "Stay analytical",
    "Do not flatten complex ideas into slogans",
  ],
  example_phrases: [
    "We must consider what else this system could express",
    "Imagination gives direction to analysis",
  ],
  is_active: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const opponent: Persona = {
  ...persona,
  id: "22222222-2222-2222-2222-222222222222",
  name: "Carl Sagan",
  slug: "carl-sagan",
  avatar: "/avatars/carl-sagan.svg",
};

const clarification: TopicClarification = {
  debate_question: "Should frontier AI be open source?",
  criteria: ["safety", "innovation", "accountability"],
  candidates: ["open release", "restricted release"],
};

const transcript: DebateMessage[] = [
  {
    id: "33333333-3333-3333-3333-333333333333",
    participant_id: "44444444-4444-4444-4444-444444444444",
    side: "B",
    phase: "opening",
    turn_number: 2,
    bubble_index: 1,
    sequence_index: 1,
    content: "Open release can widen scientific scrutiny.",
    created_at: new Date().toISOString(),
  },
];

describe("prompt templates", () => {
  it("injects persona profile fields into debate turn prompts as behavioral guidance", () => {
    const prompt = buildTurnPrompt({
      topic: "Open source AI",
      clarification,
      activePersona: persona,
      activeSide: "A",
      opponentPersona: opponent,
      phase: "rebuttal",
      transcript,
    });

    expect(prompt).toContain("Persona profile to use while thinking, speaking, and arguing");
    expect(prompt).toContain("How this persona thinks:");
    expect(prompt).toContain("How this persona sounds:");
    expect(prompt).toContain("How this persona argues:");
    expect(prompt).toContain(persona.bio);
    expect(prompt).toContain(persona.personality);
    expect(prompt).toContain(persona.speaking_style);
    expect(prompt).toContain(persona.tone);
    expect(prompt).toContain(persona.argument_style);
    expect(prompt).toContain(persona.beliefs[0]);
    expect(prompt).toContain(persona.common_patterns[0]);
    expect(prompt).toContain(persona.rules[0]);
    expect(prompt).toContain(persona.example_phrases[0]);
    expect(prompt).toContain("Answer what the opponent has actually argued in the transcript");
    expect(prompt).toContain("Rebuttal phase goals:");
  });

  it("gives the judge persona context without letting persona fame decide the result", () => {
    const prompt = buildJudgePrompt({
      topic: "Open source AI",
      clarification,
      personaA: persona,
      personaB: opponent,
      transcript,
    });

    expect(prompt).toContain("Use persona profiles only to understand each side's intended worldview and style");
    expect(prompt).toContain(persona.example_phrases[0]);
    expect(prompt).toContain(opponent.common_patterns[0]);
  });
});
