"use client";

import type { Persona } from "@debate/shared";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { createDebate } from "../lib/api";

type Props = {
  personas: Persona[];
};

export function CreateDebateForm({ personas }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [personaA, setPersonaA] = useState(personas[0]?.slug ?? "");
  const [personaB, setPersonaB] = useState(personas[1]?.slug ?? personas[0]?.slug ?? "");
  const [topic, setTopic] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    setError(null);

    startTransition(async () => {
      try {
        const debate = await createDebate({
          persona_a_slug: personaA,
          persona_b_slug: personaB,
          topic,
        });

        router.push(`/debates/${debate.id}`);
      } catch (submissionError) {
        const message =
          submissionError instanceof Error
            ? submissionError.message
            : "Unable to create debate.";

        setError(message);
      }
    });
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <span className="eyebrow">Create Debate</span>
          <h1>Choose two personas and give them something worth arguing about.</h1>
        </div>
      </div>

      <div className="form-grid">
        <label className="field">
          <span>Persona A</span>
          <select value={personaA} onChange={(event) => setPersonaA(event.target.value)}>
            {personas.map((persona) => (
              <option key={persona.slug} value={persona.slug}>
                {persona.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Persona B</span>
          <select value={personaB} onChange={(event) => setPersonaB(event.target.value)}>
            {personas.map((persona) => (
              <option key={persona.slug} value={persona.slug}>
                {persona.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="field">
        <span>Debate topic</span>
        <textarea
          placeholder="Should public schools replace most homework with AI-guided tutoring?"
          rows={5}
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
        />
      </label>

      {error ? <p className="form-error">{error}</p> : null}

      <div className="form-footer">
        <p>
          The backend will clarify the topic first, then generate openings, rebuttals,
          closings, and a judge summary.
        </p>
        <button
          className="button button-primary"
          disabled={isPending || topic.trim().length < 10 || personaA === personaB}
          onClick={submit}
          type="button"
        >
          {isPending ? "Creating debate..." : "Start debate"}
        </button>
      </div>
    </div>
  );
}
