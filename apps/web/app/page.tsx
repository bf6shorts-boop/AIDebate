import Link from "next/link";

import { fetchRecentDebates } from "../lib/api";

export default async function HomePage() {
  const debates = await fetchRecentDebates();

  return (
    <main className="shell">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">AI Persona Debate V2</span>
          <h1>Watch ideas collide through personas, not plain answers.</h1>
          <p>
            Pick two personas, set the topic, and replay a structured debate with
            paced chat bubbles, avatars, and a final judge summary.
          </p>
        </div>
        <div className="hero-actions">
          <Link className="button button-primary" href="/create">
            Create a debate
          </Link>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <span className="eyebrow">Recent Debates</span>
            <h2>Freshly generated conversations</h2>
          </div>
          <Link className="button button-secondary" href="/create">
            New debate
          </Link>
        </div>

        {debates.length === 0 ? (
          <div className="empty-state">
            <p>No debates yet. Create the first one and it will appear here.</p>
          </div>
        ) : (
          <div className="debate-grid">
            {debates.map((debate) => (
              <Link key={debate.id} className="debate-card" href={`/debates/${debate.id}`}>
                <div className="participant-row">
                  {debate.participants.map((participant) => (
                    <div key={`${debate.id}-${participant.side}`} className="participant-pill">
                      <img
                        alt={participant.name}
                        className="participant-avatar"
                        src={participant.avatar}
                      />
                      <span>{participant.name}</span>
                    </div>
                  ))}
                </div>
                <h3>{debate.debate_question ?? debate.topic_input}</h3>
                <p>{debate.topic_input}</p>
                <span className="timestamp">
                  {new Date(debate.created_at).toLocaleString()}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
