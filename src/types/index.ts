export interface RankingItem {
  id: string;
  label: string;
}

export interface Ranking {
  id: string;
  title: string;
  category: string;
  items: RankingItem[];
  createdAt: string;
}

export interface Vote {
  rankingId: string;
  orderedItemIds: string[]; // from position 0 (1st) to N (last)
  submittedAt: string;
}

export interface AggregatedResult {
  item: RankingItem;
  avgPosition: number; // lower = better
  voteCount: number;
  rank: number;
}
