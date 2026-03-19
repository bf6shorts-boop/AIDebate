import Link from "next/link";

import { CreateDebateForm } from "../../components/create-debate-form";
import { fetchPersonas } from "../../lib/api";

export default async function CreatePage() {
  const personas = await fetchPersonas();

  return (
    <main className="shell">
      <div className="page-header">
        <Link className="button button-secondary" href="/">
          Back home
        </Link>
      </div>
      <CreateDebateForm personas={personas} />
    </main>
  );
}
