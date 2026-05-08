import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Plus, Trophy } from "lucide-react";

export const Navbar: React.FC = () => {
  const location = useLocation();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[#1e1e1e] bg-[#0A0A0A]/90 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2 group"
          aria-label="RANKD Início"
        >
          <Trophy
            size={18}
            className="text-[#E8FF00] group-hover:scale-110 transition-transform"
          />
          <span className="font-display text-2xl tracking-wider text-white group-hover:text-[#E8FF00] transition-colors">
            RANKD
          </span>
        </Link>

        <Link
          to="/criar"
          className={`flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest px-4 py-2 rounded-lg transition-all duration-200 ${
            location.pathname === "/criar"
              ? "bg-[#E8FF00] text-[#0A0A0A]"
              : "border border-[#2a2a2a] text-[#888888] hover:border-[#E8FF00] hover:text-[#E8FF00]"
          }`}
        >
          <Plus size={14} />
          Novo Ranking
        </Link>
      </div>
    </nav>
  );
};
