import type { CreateDebateInput, DebateDetail, Persona, RecentDebate } from "@debate/shared";

function getApiBaseUrl() {
  if (typeof window !== "undefined") {
    return process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
  }

  return (
    process.env.API_BASE_URL ??
    process.env.NEXT_PUBLIC_API_BASE_URL ??
    "http://127.0.0.1:4000"
  );
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: init?.cache ?? "no-store",
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(body || `API request failed with status ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function fetchRecentDebates() {
  const payload = await apiFetch<{ debates: RecentDebate[] }>("/api/debates/recent");
  return payload.debates;
}

export async function fetchPersonas() {
  const payload = await apiFetch<{ personas: Persona[] }>("/api/personas");
  return payload.personas;
}

export async function fetchDebate(id: string) {
  const payload = await apiFetch<{ debate: DebateDetail }>(`/api/debates/${id}`);
  return payload.debate;
}

export async function createDebate(input: CreateDebateInput) {
  const payload = await apiFetch<{ debate: { id: string; status: string } }>("/api/debates", {
    method: "POST",
    body: JSON.stringify(input),
  });

  return payload.debate;
}
