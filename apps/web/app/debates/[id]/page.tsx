import Link from "next/link";

import { DebatePlayer } from "../../../components/debate-player";
import { fetchDebate } from "../../../lib/api";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function DebatePage({ params }: Props) {
  const { id } = await params;
  const debate = await fetchDebate(id);

  return (
    <main className="shell">
      <div className="page-header">
        <Link className="button button-secondary" href="/">
          Back home
        </Link>
        <Link className="button button-secondary" href="/create">
          New debate
        </Link>
      </div>
      <DebatePlayer debateId={id} initialDebate={debate} />
    </main>
  );
}
