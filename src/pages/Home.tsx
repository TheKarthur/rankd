import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Vote, ChevronRight, Plus, BarChart3, Loader2 } from "lucide-react";
import { getRankings, getVoteCount } from "../lib/api";
import type { Ranking } from "../types";
import { Button } from "../components/ui/Button";

const EmptySVG = () => (
  <svg
    viewBox="0 0 200 160"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-48 h-auto opacity-60"
    aria-hidden="true"
  >
    <rect x="20" y="40" width="160" height="24" rx="6" fill="#1e1e1e" />
    <rect x="20" y="74" width="120" height="24" rx="6" fill="#1e1e1e" />
    <rect x="20" y="108" width="140" height="24" rx="6" fill="#1e1e1e" />
    <circle cx="158" cy="40" r="20" fill="#E8FF00" fillOpacity="0.1" />
    <text x="151" y="46" fontFamily="monospace" fontSize="14" fill="#E8FF00" opacity="0.5">?</text>
  </svg>
);

export const Home: React.FC = () => {
  const [rankings, setRankings] = useState<Ranking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getRankings()
      .then(setRankings)
      .catch(() => setError("Não foi possível conectar ao servidor."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen pt-14">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        {/* Cabeçalho da seção */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#E8FF00] mb-1">
              Rankings da comunidade
            </p>
            <h1 className="font-display text-4xl sm:text-5xl text-white leading-none">
              TODOS OS RANKINGS
            </h1>
          </div>
          <Link to="/criar">
            <Button size="md" className="flex">
              <Plus size={15} />
              <span className="hidden sm:inline">Criar ranking</span>
              <span className="sm:hidden">Criar</span>
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-28 gap-3 text-[#555555]">
            <Loader2 size={20} className="animate-spin" />
            <span className="font-mono text-sm">Carregando...</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-28 gap-4 text-center">
            <p className="font-mono text-sm text-red-400">{error}</p>
            <p className="font-mono text-xs text-[#444444]">
              Verifique se o servidor está rodando em{" "}
              <code className="text-[#E8FF00]">{import.meta.env.VITE_API_URL || "http://localhost:3001"}</code>
            </p>
          </div>
        ) : rankings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-28 gap-6 text-center">
            <EmptySVG />
            <div>
              <p className="font-display text-3xl text-[#F0F0F0] mb-2">
                NENHUM RANKING AINDA
              </p>
              <p className="font-body text-[#555555] text-sm max-w-xs">
                Seja o primeiro a criar um. Leva menos de 30 segundos.
              </p>
            </div>
            <Link to="/criar">
              <Button variant="outline">
                <Plus size={14} />
                Criar o primeiro ranking
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {rankings.map((ranking, i) => (
              <RankingCard key={ranking.id} ranking={ranking} index={i} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

interface RankingCardProps {
  ranking: Ranking;
  index: number;
}

const RankingCard: React.FC<RankingCardProps> = ({ ranking, index }) => {
  const [voteCount, setVoteCount] = useState<number | null>(null);
  const staggerClass = `stagger-${Math.min(index + 1, 8)}`;

  useEffect(() => {
    getVoteCount(ranking.id).then(setVoteCount).catch(() => setVoteCount(0));
  }, [ranking.id]);

  return (
    <article
      className={`animate-fade-up ${staggerClass} group relative flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 p-5 sm:p-6 rounded-xl border border-[#1e1e1e] bg-[#111111] hover:border-[#2a2a2a] hover:bg-[#141414] transition-all duration-200`}
    >
      {/* Categoria */}
      <div className="flex-shrink-0">
        <span className="inline-block font-mono text-[10px] uppercase tracking-[0.2em] text-[#E8FF00] bg-[#E8FF00]/10 px-2.5 py-1 rounded-md">
          {ranking.category}
        </span>
      </div>

      {/* Informações */}
      <div className="flex-1 min-w-0">
        <h2 className="font-display text-2xl sm:text-3xl text-white group-hover:text-[#E8FF00] transition-colors leading-tight mb-1">
          {ranking.title}
        </h2>
        <p className="font-mono text-xs text-[#555555]">
          {ranking.items.length} itens &middot;{" "}
          {new Date(ranking.createdAt).toLocaleDateString("pt-BR", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </p>
      </div>

      {/* Stats + ações */}
      <div className="flex items-center gap-4 sm:gap-6 flex-shrink-0">
        <div className="flex items-center gap-1.5 text-[#555555]">
          <Vote size={14} />
          {voteCount === null ? (
            <span className="font-mono text-xs text-[#333333]">…</span>
          ) : (
            <>
              <span className="font-mono text-sm font-medium text-[#888888]">
                {voteCount}
              </span>
              <span className="font-mono text-xs text-[#444444]">
                {voteCount === 1 ? "voto" : "votos"}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/ranking/${ranking.id}/resultados`}
            className="p-2 rounded-lg border border-[#1e1e1e] text-[#555555] hover:border-[#E8FF00] hover:text-[#E8FF00] transition-all"
            title="Ver Resultados"
            aria-label="Ver resultados"
          >
            <BarChart3 size={15} />
          </Link>

          <Link
            to={`/ranking/${ranking.id}`}
            className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wide px-4 py-2 rounded-lg bg-[#E8FF00] text-[#0A0A0A] hover:bg-[#c9e000] transition-colors font-bold"
          >
            Votar
            <ChevronRight size={13} />
          </Link>
        </div>
      </div>
    </article>
  );
};
