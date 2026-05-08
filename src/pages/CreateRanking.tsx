import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import { Plus, Trash2, ArrowLeft, GripVertical, Loader2 } from "lucide-react";
import { saveRanking } from "../lib/api";
import type { Ranking, RankingItem } from "../types";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";

const CATEGORIAS = [
  "Filmes",
  "Música",
  "Games",
  "Séries",
  "Livros",
  "Comida",
  "Esportes",
  "Tecnologia",
  "Pessoas",
  "Lugares",
  "Outro",
];

export const CreateRanking: React.FC = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Outro");
  const [customCategory, setCustomCategory] = useState("");
  const [items, setItems] = useState<RankingItem[]>([
    { id: uuidv4(), label: "" },
    { id: uuidv4(), label: "" },
  ]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const finalCategory =
    category === "Outro" && customCategory.trim()
      ? customCategory.trim()
      : category;

  const addItem = () => {
    if (items.length >= 20) return;
    setItems((prev) => [...prev, { id: uuidv4(), label: "" }]);
  };

  const removeItem = (id: string) => {
    if (items.length <= 2) return;
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateItem = (id: string, label: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, label } : item))
    );
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!title.trim()) newErrors.title = "Título é obrigatório";
    const filledItems = items.filter((i) => i.label.trim());
    if (filledItems.length < 2) newErrors.items = "Adicione pelo menos 2 itens";
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    setServerError(null);

    const ranking: Ranking = {
      id: uuidv4(),
      title: title.trim(),
      category: finalCategory,
      items: items
        .filter((i) => i.label.trim())
        .map((i) => ({ id: i.id, label: i.label.trim() })),
      createdAt: new Date().toISOString(),
    };

    try {
      await saveRanking(ranking);
      navigate(`/ranking/${ranking.id}`);
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Erro ao salvar no servidor"
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-14">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        {/* Voltar */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-[#555555] hover:text-[#E8FF00] transition-colors mb-10"
        >
          <ArrowLeft size={14} />
          Voltar
        </button>

        {/* Cabeçalho */}
        <div className="mb-10">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#E8FF00] mb-3">
            Novo Ranking
          </p>
          <h1 className="font-display text-5xl sm:text-6xl text-white leading-none">
            CRIAR SEU<br />RANKING
          </h1>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-8">
          {/* Título */}
          <Input
            label="Título"
            id="ranking-title"
            placeholder="Ex: Melhores Álbuns de Todos os Tempos"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors((p) => ({ ...p, title: "" }));
            }}
            error={errors.title}
          />

          {/* Categoria */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="ranking-category"
              className="text-xs font-mono uppercase tracking-widest text-[#888888]"
            >
              Categoria
            </label>
            <select
              id="ranking-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-[#111111] border border-[#1e1e1e] text-[#F0F0F0] px-4 py-3 rounded-lg text-sm font-body outline-none focus:border-[#E8FF00] focus:ring-1 focus:ring-[#E8FF00]/30 transition-colors hover:border-[#2a2a2a]"
            >
              {CATEGORIAS.map((c) => (
                <option key={c} value={c} className="bg-[#111111]">
                  {c}
                </option>
              ))}
            </select>
            {category === "Outro" && (
              <Input
                id="custom-category"
                placeholder="Digite sua categoria..."
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                className="mt-2"
              />
            )}
          </div>

          {/* Itens */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono uppercase tracking-widest text-[#888888]">
                Itens{" "}
                <span className="text-[#444444]">
                  ({items.filter((i) => i.label.trim()).length}/20)
                </span>
              </label>
              {errors.items && (
                <span className="text-xs text-red-400 font-mono">
                  {errors.items}
                </span>
              )}
            </div>

            <div className="space-y-2">
              {items.map((item, index) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 group animate-fade-up"
                  style={{ animationDelay: `${index * 0.04}s` }}
                >
                  <div className="flex-shrink-0 w-7 text-center">
                    <span className="font-mono text-xs text-[#333333] group-focus-within:text-[#E8FF00] transition-colors">
                      {index + 1}
                    </span>
                  </div>
                  <GripVertical size={14} className="text-[#2a2a2a] flex-shrink-0" />
                  <input
                    id={`item-${index}`}
                    type="text"
                    placeholder={`Item ${index + 1}…`}
                    value={item.label}
                    onChange={(e) => {
                      updateItem(item.id, e.target.value);
                      if (errors.items) setErrors((p) => ({ ...p, items: "" }));
                    }}
                    className="flex-1 bg-[#111111] border border-[#1e1e1e] text-[#F0F0F0] placeholder:text-[#333333] px-4 py-2.5 rounded-lg text-sm font-body outline-none focus:border-[#E8FF00] focus:ring-1 focus:ring-[#E8FF00]/30 transition-colors hover:border-[#2a2a2a]"
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    disabled={items.length <= 2}
                    className="flex-shrink-0 p-1.5 rounded-md text-[#333333] hover:text-red-400 hover:bg-red-400/10 transition-all disabled:opacity-20 disabled:cursor-not-allowed"
                    aria-label={`Remover item ${index + 1}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            {items.length < 20 && (
              <button
                type="button"
                onClick={addItem}
                className="flex items-center gap-2 font-mono text-xs uppercase tracking-wide text-[#555555] hover:text-[#E8FF00] transition-colors py-2 px-3 rounded-lg hover:bg-[#E8FF00]/5 border border-dashed border-[#222222] hover:border-[#E8FF00]/30 mt-1"
              >
                <Plus size={13} />
                Adicionar item
              </button>
            )}
          </div>

          {/* Erro do servidor */}
          {serverError && (
            <p className="font-mono text-xs text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-4 py-3">
              ⚠ {serverError}
            </p>
          )}

          {/* Enviar */}
          <div className="pt-4 border-t border-[#1e1e1e]">
            <Button
              type="submit"
              size="lg"
              disabled={submitting}
              className="w-full"
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Salvando no servidor…
                </>
              ) : (
                "Criar Ranking →"
              )}
            </Button>
            <p className="font-mono text-xs text-[#444444] text-center mt-3">
              Você receberá um link para compartilhar após a criação
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
