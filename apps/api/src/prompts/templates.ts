import type {
  DebateMessage,
  JudgeSummary,
  Persona,
  TopicClarification,
} from "@debate/shared";
import type { DebatePhase, ParticipantSide } from "@debate/shared";

type PromptPersona = Pick<
  Persona,
  | "name"
  | "bio"
  | "personality"
  | "speaking_style"
  | "tone"
  | "beliefs"
  | "argument_style"
  | "common_patterns"
  | "rules"
  | "example_phrases"
>;

function bulletList(items: string[]) {
  return items.map((item) => `- ${item}`).join("\n");
}

function formatPersonaProfile(persona: PromptPersona, side: ParticipantSide) {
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

function formatOpponentProfile(persona: PromptPersona, side: ParticipantSide) {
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

export function buildClarifierPrompt(topic: string) {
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

function formatTranscript(messages: DebateMessage[]) {
  if (messages.length === 0) {
    return "No prior messages yet.";
  }

  return messages
    .map(
      (message) =>
        `#${message.sequence_index} Side ${message.side} (${message.phase}): ${message.content}`,
    )
    .join("\n");
}

function phaseDirective(phase: DebatePhase) {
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

export function buildTurnPrompt(input: {
  topic: string;
  clarification: TopicClarification;
  activePersona: PromptPersona;
  activeSide: ParticipantSide;
  opponentPersona: PromptPersona;
  phase: DebatePhase;
  transcript: DebateMessage[];
}) {
  const { topic, clarification, activePersona, activeSide, opponentPersona, phase, transcript } =
    input;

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

export function buildJudgePrompt(input: {
  topic: string;
  clarification: TopicClarification;
  personaA: PromptPersona;
  personaB: PromptPersona;
  transcript: DebateMessage[];
}) {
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

export function judgeToTranscript(summary: JudgeSummary) {
  return [
    summary.summary,
    ...summary.key_takeaways.slice(0, 2),
    summary.reasoning,
  ];
}
