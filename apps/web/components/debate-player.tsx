"use client";

import type { DebateDetail } from "@debate/shared";
import { useEffect, useMemo, useState } from "react";

import { fetchDebate } from "../lib/api";
import {
  getParticipantMap,
  getVisibleMessages,
  hasFinishedPlayback,
} from "../lib/playback";

const POLL_INTERVAL_MS = 3000;
const TYPING_MS = Number(process.env.NEXT_PUBLIC_PLAYBACK_TYPING_MS ?? 1200);

type Props = {
  debateId: string;
  initialDebate: DebateDetail;
};

export function DebatePlayer({ debateId, initialDebate }: Props) {
  const [debate, setDebate] = useState(initialDebate);
  const [revealedCount, setRevealedCount] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (debate.status === "completed" || debate.status === "failed") {
      return;
    }

    const interval = window.setInterval(async () => {
      try {
        const nextDebate = await fetchDebate(debateId);
        setDebate(nextDebate);
      } catch (error) {
        console.error("Failed to refresh debate.", error);
      }
    }, POLL_INTERVAL_MS);

    return () => window.clearInterval(interval);
  }, [debate.status, debateId]);

  useEffect(() => {
    if (debate.status !== "completed") {
      return;
    }

    if (showTranscript || isPaused || revealedCount >= debate.messages.length) {
      setIsTyping(false);
      return;
    }

    setIsTyping(true);

    const timeout = window.setTimeout(() => {
      setIsTyping(false);
      setRevealedCount((current) => current + 1);
    }, TYPING_MS);

    return () => window.clearTimeout(timeout);
  }, [debate.messages.length, debate.status, isPaused, revealedCount, showTranscript]);

  const participantMap = useMemo(
    () => getParticipantMap(debate.participants),
    [debate.participants],
  );
  const visibleMessages = getVisibleMessages(debate.messages, revealedCount, showTranscript);
  const playbackFinished = hasFinishedPlayback(debate, revealedCount);

  return (
    <div className="panel debate-panel">
      <div className="panel-header">
        <div>
          <span className="eyebrow">Debate Replay</span>
          <h1>{debate.debate_question ?? debate.topic_input}</h1>
          <p>{debate.topic_input}</p>
        </div>
        <div className="control-row">
          <button
            className="button button-secondary"
            onClick={() => setIsPaused((current) => !current)}
            type="button"
          >
            {isPaused ? "Resume" : "Pause"}
          </button>
          <button
            className="button button-secondary"
            onClick={() => {
              setIsTyping(false);
              setRevealedCount(debate.messages.length);
            }}
            type="button"
          >
            Skip
          </button>
          <button
            className="button button-secondary"
            onClick={() => setShowTranscript((current) => !current)}
            type="button"
          >
            {showTranscript ? "Hide transcript" : "Transcript"}
          </button>
        </div>
      </div>

      <div className="criteria-row">
        {debate.criteria.map((criterion) => (
          <span key={criterion} className="criteria-pill">
            {criterion}
          </span>
        ))}
      </div>

      {debate.status !== "completed" ? (
        <div className="status-card">
          <div className="typing-dot-row">
            <span />
            <span />
            <span />
          </div>
          <h2>
            {debate.status === "failed" ? "Debate generation failed" : "Generating debate"}
          </h2>
          <p>
            {debate.status === "failed"
              ? debate.error_message ?? "The generation step did not complete."
              : "The backend is clarifying the topic and generating the structured transcript."}
          </p>
        </div>
      ) : null}

      <div className="chat-stack">
        {visibleMessages.map((message) => {
          const participant = participantMap.get(message.participant_id);

          if (!participant) {
            return null;
          }

          return (
            <div
              key={message.id}
              className={`chat-row ${message.side === "A" ? "chat-row-left" : "chat-row-right"}`}
            >
              <img alt={participant.name} className="chat-avatar" src={participant.avatar} />
              <div className="chat-bubble-group">
                <span className="chat-name">
                  {participant.name} · {message.phase}
                </span>
                <div className="chat-bubble">{message.content}</div>
              </div>
            </div>
          );
        })}

        {debate.status === "completed" && isTyping && !showTranscript ? (
          <div className="chat-row chat-row-left">
            <div className="typing-indicator">
              <span />
              <span />
              <span />
            </div>
          </div>
        ) : null}
      </div>

      {debate.summary && (showTranscript || playbackFinished) ? (
        <section className="judge-card">
          <span className="eyebrow">Judge Summary</span>
          <h2>{debate.summary.winner_side ? `Winner: Side ${debate.summary.winner_side}` : "Result: Draw"}</h2>
          <p>{debate.summary.summary}</p>
          <p>{debate.summary.reasoning}</p>
          <div className="criteria-row">
            {debate.summary.key_takeaways.map((item) => (
              <span key={item} className="criteria-pill">
                {item}
              </span>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
