import type { Ranking, Vote, AggregatedResult } from "../types";

// ── URL base da API ───────────────────────────────────────────────────────────
// Em desenvolvimento usa localhost; em produção coloque a URL da sua VPS.
// Exemplo: "https://api.seudominio.com"
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Erro desconhecido" }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

// ── Rankings ──────────────────────────────────────────────────────────────────

export async function getRankings(): Promise<Ranking[]> {
  return apiFetch<Ranking[]>("/api/rankings");
}

export async function getRankingById(id: string): Promise<Ranking | null> {
  try {
    return await apiFetch<Ranking>(`/api/rankings/${id}`);
  } catch {
    return null;
  }
}

export async function saveRanking(ranking: Ranking): Promise<void> {
  await apiFetch("/api/rankings", {
    method: "POST",
    body: JSON.stringify(ranking),
  });
}

// ── Votos ─────────────────────────────────────────────────────────────────────

export async function getVoteCount(rankingId: string): Promise<number> {
  const data = await apiFetch<{ count: number }>(`/api/votes/${rankingId}`);
  return data.count;
}

export async function getVotes(rankingId: string): Promise<Vote[]> {
  const data = await apiFetch<{ votes: Vote[] }>(`/api/votes/${rankingId}`);
  return data.votes;
}

export async function saveVote(
  rankingId: string,
  orderedItemIds: string[]
): Promise<void> {
  await apiFetch(`/api/votes/${rankingId}`, {
    method: "POST",
    body: JSON.stringify({
      orderedItemIds,
      submittedAt: new Date().toISOString(),
    }),
  });
}

// ── Deduplicação (agora feita por IP no servidor) ─────────────────────────────
// O localStorage ainda é usado localmente para evitar recarregar a página
// mesmo que o servidor já tenha bloqueado.

export function hasVotedLocally(rankingId: string): boolean {
  return localStorage.getItem(`voted_${rankingId}`) === "true";
}

export function markVotedLocally(rankingId: string): void {
  localStorage.setItem(`voted_${rankingId}`, "true");
}

export async function hasVoted(rankingId: string): Promise<boolean> {
  // Verificação rápida local primeiro
  if (hasVotedLocally(rankingId)) return true;
  // Depois confirma com o servidor (para detectar voto de outra aba/sessão)
  try {
    const data = await apiFetch<{ hasVoted: boolean }>(
      `/api/votes/${rankingId}/check`
    );
    return data.hasVoted;
  } catch {
    return false;
  }
}

// ── Agregação (Borda / Posição Média) ─────────────────────────────────────────

export async function aggregateVotes(
  rankingId: string
): Promise<AggregatedResult[]> {
  const [ranking, { votes }] = await Promise.all([
    getRankingById(rankingId),
    apiFetch<{ count: number; votes: Vote[] }>(`/api/votes/${rankingId}`),
  ]);

  if (!ranking) return [];

  if (votes.length === 0) {
    return ranking.items.map((item, i) => ({
      item,
      avgPosition: i,
      voteCount: 0,
      rank: i + 1,
    }));
  }

  const positionSums: Record<string, number> = {};
  const positionCounts: Record<string, number> = {};

  for (const item of ranking.items) {
    positionSums[item.id] = 0;
    positionCounts[item.id] = 0;
  }

  for (const vote of votes) {
    vote.orderedItemIds.forEach((itemId, index) => {
      if (positionSums[itemId] !== undefined) {
        positionSums[itemId] += index;
        positionCounts[itemId] += 1;
      }
    });
  }

  const results: AggregatedResult[] = ranking.items.map((item) => {
    const count = positionCounts[item.id] || 0;
    const avg =
      count > 0 ? positionSums[item.id] / count : ranking.items.length;
    return { item, avgPosition: avg, voteCount: votes.length, rank: 0 };
  });

  results.sort((a, b) => a.avgPosition - b.avgPosition);
  results.forEach((r, i) => {
    r.rank = i + 1;
  });

  return results;
}
