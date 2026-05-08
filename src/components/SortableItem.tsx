import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { clsx } from "clsx";

interface SortableItemProps {
  id: string;
  label: string;
  index: number;
}

export const SortableItem: React.FC<SortableItemProps> = ({ id, label, index }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: isDragging ? undefined : transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={{ ...style, touchAction: "none" }}
      className={clsx(
        "relative flex items-center gap-4 px-5 py-4 rounded-xl border",
        "select-none cursor-grab",
        !isDragging && "transition-colors duration-150",
        isDragging
          ? "border-[#E8FF00]/60 bg-[#1a1a0a] shadow-2xl shadow-[#E8FF00]/10 scale-[1.02] z-50 opacity-100 cursor-grabbing"
          : "border-[#1e1e1e] bg-[#111111] hover:border-[#2a2a2a] hover:bg-[#161616]"
      )}
      {...attributes}
      {...listeners}
    >
      {/* Large ghost rank number */}
      <span
        className="absolute -left-2 top-1/2 -translate-y-1/2 font-display text-7xl leading-none pointer-events-none select-none"
        style={{
          color: isDragging ? "rgba(232,255,0,0.12)" : "rgba(255,255,255,0.04)",
          transition: "color 0.15s ease",
        }}
        aria-hidden="true"
      >
        {index + 1}
      </span>

      {/* Rank badge */}
      <div
        className={clsx(
          "relative z-10 flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center font-mono font-bold text-xs",
          index === 0
            ? "bg-[#E8FF00] text-[#0A0A0A]"
            : index === 1
            ? "bg-[#888888]/20 text-[#888888]"
            : index === 2
            ? "bg-[#5a4a00]/40 text-[#c9a800]"
            : "bg-[#1e1e1e] text-[#555555]"
        )}
      >
        {index + 1}
      </div>

      {/* Label */}
      <span className="relative z-10 flex-1 font-body font-medium text-[#F0F0F0] text-base leading-snug">
        {label}
      </span>

      {/* Drag handle indicator */}
      <GripVertical
        size={16}
        className="relative z-10 flex-shrink-0 text-[#333333] pointer-events-none"
        aria-hidden="true"
      />
    </div>
  );
};
