import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getRankingById, aggregateVotes, getVoteCount } from "../lib/api";
import type { Ranking, AggregatedResult } from "../types";
import { Button } from "../components/ui/Button";
import { ArrowLeft, CheckCircle2, Copy, Loader2, Vote } from "lucide-react";

const NoVotesSVG = () => (
  <svg viewBox="0 0 160 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-32 h-auto opacity-50" aria-hidden="true">
    <circle cx="80" cy="60" r="40" fill="#1e1e1e" />
    <rect x="60" y="45" width="40" height="6" rx="3" fill="#2a2a2a" />
    <rect x="64" y="57" width="32" height="6" rx="3" fill="#2a2a2a" />
    <rect x="68" y="69" width="24" height="6" rx="3" fill="#2a2a2a" />
    <circle cx="80" cy="60" r="40" stroke="#E8FF00" strokeOpacity="0.08" strokeWidth="1" />
  </svg>
);

const rankColors: Record<number, { bg: string; text: string; border: string }> = {
  1: { bg: "bg-[#E8FF00]/10", text: "text-[#E8FF00]", border: "border-[#E8FF00]/30" },
  2: { bg: "bg-[#C0C0C0]/10", text: "text-[#C0C0C0]", border: "border-[#C0C0C0]/20" },
  3: { bg: "bg-[#c9a800]/10", text: "text-[#c9a800]", border: "border-[#c9a800]/20" },
};

const RankMedal: React.FC<{ rank: number }> = ({ rank }) => {
  if (rank === 1) return <span className="text-2xl">🥇</span>;
  if (rank === 2) return <span className="text-2xl">🥈</span>;
  if (rank === 3) return <span className="text-2xl">🥉</span>;
  return null;
};

export const ResultsRanking: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [ranking, setRanking] = useState<Ranking | null>(null);
  const [results, setResults] = useState<AggregatedResult[]>([]);
  const [voteCount, setVoteCount] = useState(0);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    Promise.all([getRankingById(id), aggregateVotes(id), getVoteCount(id)])
      .then(([r, agg, count]) => {
        if (!r) { setNotFound(true); return; }
        setRanking(r);
        setResults(agg);
        setVoteCount(count);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  const handleShare = async () => {
    const url = `${window.location.origin}/ranking/${id}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-14 flex items-center justify-center">
        <Loader2 size={24} className="animate-spin text-[#E8FF00]" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen pt-14 flex items-center justify-center">
        <div className="text-center">
          <p className="font-display text-5xl text-[#E8FF00] mb-4">404</p>
          <p className="font-body text-[#555555] mb-6">Ranking não encontrado.</p>
          <Link to="/"><Button variant="outline">Ir para o início</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-14">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-center justify-between mb-10">
          <Link to="/" className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-[#555555] hover:text-[#E8FF00] transition-colors">
            <ArrowLeft size={14} />Início
          </Link>
          <Link to={`/ranking/${id}`} className="font-mono text-xs uppercase tracking-widest text-[#555555] hover:text-[#E8FF00] transition-colors">
            ← Página de votos
          </Link>
        </div>

        <div className="mb-8">
          <span className="inline-block font-mono text-[10px] uppercase tracking-[0.2em] text-[#E8FF00] bg-[#E8FF00]/10 px-2.5 py-1 rounded-md mb-4">
            {ranking!.category}
          </span>
          <h1 className="font-display text-4xl sm:text-6xl text-white leading-none mb-4">
            {ranking!.title}
          </h1>
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#1e1e1e] bg-[#111111]">
              <Vote size={13} className="text-[#E8FF00]" />
              <span className="font-mono text-sm font-bold text-[#F0F0F0]">{voteCount}</span>
              <span className="font-mono text-xs text-[#555555]">{voteCount === 1 ? "voto" : "votos"}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#1e1e1e] bg-[#111111]">
              <span className="font-mono text-xs text-[#555555]">{ranking!.items.length} itens</span>
            </div>
            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#1e1e1e] bg-[#111111] hover:border-[#E8FF00]/40 hover:text-[#E8FF00] text-[#555555] transition-all font-mono text-xs"
              id="share-ranking-btn"
            >
              {copied ? <><CheckCircle2 size={13} className="text-[#E8FF00]" />Link copiado!</> : <><Copy size={13} />Compartilhar</>}
            </button>
          </div>
        </div>

        {voteCount === 0 ? (
          <div className="flex flex-col items-center text-center gap-5 py-16">
            <NoVotesSVG />
            <div>
              <p className="font-display text-3xl text-[#F0F0F0] mb-2">NENHUM VOTO AINDA</p>
              <p className="font-body text-[#555555] text-sm max-w-xs">
                Seja o primeiro a votar! O ranking agregado aparecerá aqui assim que os votos chegarem.
              </p>
            </div>
            <Link to={`/ranking/${id}`}><Button>Dar o primeiro voto</Button></Link>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="font-mono text-xs uppercase tracking-widest text-[#444444] mb-5">
              Resultado agregado · posição média
            </p>
            {results.map((result, i) => {
              const colors = rankColors[result.rank] ?? { bg: "bg-[#1e1e1e]/50", text: "text-[#555555]", border: "border-[#1e1e1e]" };
              return (
                <div
                  key={result.item.id}
                  className={`animate-fade-up stagger-${Math.min(i + 1, 8)} relative flex items-center gap-5 px-5 py-4 rounded-xl border ${colors.border} ${colors.bg}`}
                  style={{ opacity: 0, animationFillMode: "forwards" }}
                >
                  <span className="absolute -left-2 top-1/2 -translate-y-1/2 font-display text-7xl leading-none pointer-events-none select-none" style={{ color: "rgba(255,255,255,0.03)" }} aria-hidden="true">
                    {result.rank}
                  </span>
                  <div className="relative z-10 flex-shrink-0 w-10 flex flex-col items-center gap-1">
                    {result.rank <= 3 ? <RankMedal rank={result.rank} /> : <span className={`font-display text-2xl leading-none ${colors.text}`}>{result.rank}</span>}
                  </div>
                  <div className="relative z-10 flex-1 min-w-0">
                    <p className="font-body font-semibold text-[#F0F0F0] text-base leading-snug">{result.item.label}</p>
                  </div>
                  <div className="relative z-10 flex-shrink-0 text-right">
                    <p className={`font-mono text-lg font-bold ${colors.text}`}>{(result.avgPosition + 1).toFixed(2)}</p>
                    <p className="font-mono text-[10px] text-[#444444] uppercase tracking-wide">pos. média</p>
                  </div>
                </div>
              );
            })}
            <p className="font-mono text-[10px] text-[#333333] text-center pt-4">
              Menor posição média = mais votado pela comunidade
            </p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 mt-10 pt-8 border-t border-[#1e1e1e]">
          <Link to={`/ranking/${id}`} className="flex-1">
            <Button variant="outline" className="w-full">Votar novamente</Button>
          </Link>
          <Link to="/criar" className="flex-1">
            <Button className="w-full">Criar seu próprio →</Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
