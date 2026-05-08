import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import {
  restrictToVerticalAxis,
  restrictToWindowEdges,
} from "@dnd-kit/modifiers";
import {
  getRankingById,
  hasVoted,
  saveVote,
  markVotedLocally,
} from "../lib/api";
import { fireConfetti } from "../lib/confetti";
import type { Ranking } from "../types";
import { SortableItem } from "../components/SortableItem";
import { Button } from "../components/ui/Button";
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  ExternalLink,
  GripVertical,
  Loader2,
  Share2,
} from "lucide-react";

export const VoteRanking: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [ranking, setRanking] = useState<Ranking | null>(null);
  const [itemIds, setItemIds] = useState<string[]>([]);
  const [alreadyVoted, setAlreadyVoted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 100,
        tolerance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    if (!id) return;

    Promise.all([getRankingById(id), hasVoted(id)])
      .then(([r, voted]) => {
        if (!r) {
          setNotFound(true);
          return;
        }
        setRanking(r);
        setItemIds(r.items.map((i) => i.id));
        setAlreadyVoted(voted);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setItemIds((prev) => {
        const oldIndex = prev.indexOf(active.id as string);
        const newIndex = prev.indexOf(over.id as string);
        return arrayMove(prev, oldIndex, newIndex);
      });
    }
  };

  const handleSubmit = async () => {
    if (!id || !ranking || submitting) return;
    setSubmitting(true);
    setSubmitError(null);

    try {
      await saveVote(id, itemIds);
      markVotedLocally(id);
      fireConfetti();
      setTimeout(() => navigate(`/ranking/${id}/resultados`), 1200);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao enviar voto";
      if (msg.includes("já votou")) {
        markVotedLocally(id);
        setAlreadyVoted(true);
      } else {
        setSubmitError(msg);
      }
      setSubmitting(false);
    }
  };

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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

  if (alreadyVoted) {
    return (
      <div className="min-h-screen pt-14">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
          <Link to="/" className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-[#555555] hover:text-[#E8FF00] transition-colors mb-10">
            <ArrowLeft size={14} />Início
          </Link>
          <div className="flex flex-col items-center text-center gap-6 py-16">
            <div className="w-16 h-16 rounded-full bg-[#E8FF00]/10 flex items-center justify-center animate-scale-in">
              <CheckCircle2 size={32} className="text-[#E8FF00]" />
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#E8FF00] mb-3">Você já votou</p>
              <h1 className="font-display text-4xl sm:text-5xl text-white mb-3">{ranking!.title}</h1>
              <p className="font-body text-[#555555]">Você já enviou seu voto para este ranking.</p>
            </div>
            <Link to={`/ranking/${id}/resultados`}>
              <Button size="lg"><BarChart3 size={18} />Ver Resultados</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const orderedItems = itemIds.map(
    (itemId) => ranking!.items.find((i) => i.id === itemId)!
  );

  return (
    <div className="min-h-screen pt-14">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <Link to="/" className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-[#555555] hover:text-[#E8FF00] transition-colors mb-10">
          <ArrowLeft size={14} />Todos os Rankings
        </Link>

        <div className="mb-2">
          <span className="inline-block font-mono text-[10px] uppercase tracking-[0.2em] text-[#E8FF00] bg-[#E8FF00]/10 px-2.5 py-1 rounded-md mb-4">
            {ranking!.category}
          </span>
          <h1 className="font-display text-4xl sm:text-6xl text-white leading-none mb-3">
            {ranking!.title}
          </h1>
          <div className="flex items-center justify-between">
            <p className="font-mono text-xs text-[#555555]">
              Arraste para classificar {ranking!.items.length} itens · #1 no topo
            </p>
            <button onClick={handleCopyLink} className="flex items-center gap-1.5 font-mono text-xs text-[#555555] hover:text-[#E8FF00] transition-colors">
              {copied ? <><CheckCircle2 size={12} className="text-[#E8FF00]" />Copiado!</> : <><Share2 size={12} />Compartilhar</>}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 px-4 py-3 rounded-lg border border-[#1e1e1e] bg-[#111111]/50 mb-8 mt-6">
          <GripVertical size={14} className="text-[#E8FF00] flex-shrink-0" />
          <p className="font-mono text-xs text-[#555555]">
            Arraste os cards para ordenar do seu favorito (#1) ao menos favorito
          </p>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
          modifiers={[restrictToVerticalAxis, restrictToWindowEdges]}
        >
          <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
            <div className="flex flex-col gap-2 mb-8">
              {orderedItems.map((item, index) => (
                <SortableItem key={item.id} id={item.id} label={item.label} index={index} />
              ))}
            </div>
          </SortableContext>
        </DndContext>

        {submitError && (
          <p className="font-mono text-xs text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-4 py-3 mb-4">
            ⚠ {submitError}
          </p>
        )}

        <div className="border-t border-[#1e1e1e] pt-6 flex flex-col gap-3">
          <Button size="lg" onClick={handleSubmit} disabled={submitting} className="w-full animate-pulse-glow" id="submit-vote-btn">
            {submitting ? <><Loader2 size={16} className="animate-spin" />Enviando…</> : "Enviar meu ranking →"}
          </Button>
          <Link to={`/ranking/${id}/resultados`} className="flex items-center justify-center gap-1.5 font-mono text-xs text-[#444444] hover:text-[#888888] transition-colors">
            <ExternalLink size={11} />Pular e ver os resultados atuais
          </Link>
        </div>
      </div>
    </div>
  );
};
