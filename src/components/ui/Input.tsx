import React from "react";
import { clsx } from "clsx";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  className,
  id,
  ...props
}) => {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-mono uppercase tracking-widest text-[#888888]"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={clsx(
          "w-full bg-[#111111] border text-[#F0F0F0] placeholder:text-[#444444]",
          "px-4 py-3 rounded-lg text-sm font-body",
          "transition-colors duration-150 outline-none",
          "focus:border-[#E8FF00] focus:ring-1 focus:ring-[#E8FF00]/30",
          error ? "border-red-500/60" : "border-[#1e1e1e] hover:border-[#2a2a2a]",
          className
        )}
        {...props}
      />
      {error && (
        <p className="text-xs text-red-400 font-mono">{error}</p>
      )}
    </div>
  );
};
