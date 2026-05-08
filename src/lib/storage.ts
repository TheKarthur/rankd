import type { Ranking, Vote, AggregatedResult } from "../types";

// ── Rankings ──────────────────────────────────────────────────────────────────

export function getRankings(): Ranking[] {
  try {
    const raw = localStorage.getItem("rankings");
    return raw ? (JSON.parse(raw) as Ranking[]) : [];
  } catch {
    return [];
  }
}

export function getRankingById(id: string): Ranking | null {
  return getRankings().find((r) => r.id === id) ?? null;
}

export function saveRanking(ranking: Ranking): void {
  const rankings = getRankings();
  const existing = rankings.findIndex((r) => r.id === ranking.id);
  if (existing >= 0) {
    rankings[existing] = ranking;
  } else {
    rankings.unshift(ranking);
  }
  localStorage.setItem("rankings", JSON.stringify(rankings));
}

// ── Votes ─────────────────────────────────────────────────────────────────────

export function getVotes(rankingId: string): Vote[] {
  try {
    const raw = localStorage.getItem(`votes_${rankingId}`);
    return raw ? (JSON.parse(raw) as Vote[]) : [];
  } catch {
    return [];
  }
}

export function saveVote(rankingId: string, orderedItemIds: string[]): Vote {
  const votes = getVotes(rankingId);
  const vote: Vote = {
    rankingId,
    orderedItemIds,
    submittedAt: new Date().toISOString(),
  };
  votes.push(vote);
  localStorage.setItem(`votes_${rankingId}`, JSON.stringify(votes));
  return vote;
}

export function getVoteCount(rankingId: string): number {
  return getVotes(rankingId).length;
}

// ── Deduplication ─────────────────────────────────────────────────────────────

export function hasVoted(rankingId: string): boolean {
  return localStorage.getItem(`voted_${rankingId}`) === "true";
}

export function markVoted(rankingId: string): void {
  localStorage.setItem(`voted_${rankingId}`, "true");
}

// ── Aggregation (Borda / Average Position) ────────────────────────────────────

export function aggregateVotes(rankingId: string): AggregatedResult[] {
  const ranking = getRankingById(rankingId);
  if (!ranking) return [];

  const votes = getVotes(rankingId);
  if (votes.length === 0) {
    return ranking.items.map((item, i) => ({
      item,
      avgPosition: i,
      voteCount: 0,
      rank: i + 1,
    }));
  }

  // Sum positions per item
  const positionSums: Record<string, number> = {};
  const positionCounts: Record<string, number> = {};

  for (const item of ranking.items) {
    positionSums[item.id] = 0;
    positionCounts[item.id] = 0;
  }

  for (const vote of votes) {
    vote.orderedItemIds.forEach((itemId, index) => {
      if (positionSums[itemId] !== undefined) {
        positionSums[itemId] += index; // 0-indexed (0 = 1st place)
        positionCounts[itemId] += 1;
      }
    });
  }

  const results: AggregatedResult[] = ranking.items.map((item) => {
    const count = positionCounts[item.id] || 0;
    const avg = count > 0 ? positionSums[item.id] / count : ranking.items.length;
    return {
      item,
      avgPosition: avg,
      voteCount: votes.length,
      rank: 0, // assigned below
    };
  });

  // Sort ascending (lower avg = closer to #1)
  results.sort((a, b) => a.avgPosition - b.avgPosition);
  results.forEach((r, i) => {
    r.rank = i + 1;
  });

  return results;
}
