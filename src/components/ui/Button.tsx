import React from "react";
import { clsx } from "clsx";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
}

export const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}) => {
  const base =
    "inline-flex items-center justify-center font-body font-semibold tracking-wide transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8FF00] disabled:opacity-40 disabled:cursor-not-allowed";

  const variants = {
    primary:
      "bg-[#E8FF00] text-[#0A0A0A] hover:bg-[#c9e000] active:scale-95",
    ghost:
      "bg-transparent text-[#F0F0F0] hover:bg-white/5 active:scale-95",
    outline:
      "bg-transparent border border-[#2a2a2a] text-[#F0F0F0] hover:border-[#E8FF00] hover:text-[#E8FF00] active:scale-95",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-sm rounded-md gap-1.5",
    md: "px-5 py-2.5 text-sm rounded-lg gap-2",
    lg: "px-7 py-3.5 text-base rounded-xl gap-2.5",
  };

  return (
    <button
      className={clsx(base, variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </button>
  );
};
