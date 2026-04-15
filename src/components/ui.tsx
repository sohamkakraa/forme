"use client";

import { ButtonHTMLAttributes, ReactNode } from "react";

/* ─── Step Header ─── */
export function StepHeader({
  num,
  title,
  subtitle,
}: {
  num: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className={subtitle ? "mb-4" : "mb-12"}>
      <div className="text-[11px] tracking-[6px] uppercase opacity-40 mb-3 font-body">
        Step {num}
      </div>
      <h2 className="font-heading text-3xl md:text-[42px] font-light m-0">
        {title}
      </h2>
      {subtitle && (
        <p className="text-sm opacity-50 mt-3 mb-12 max-w-lg leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}

/* ─── Primary Button ─── */
interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  full?: boolean;
  ghost?: boolean;
}

export function Btn({ children, full, ghost, className, disabled, ...props }: BtnProps) {
  return (
    <button
      disabled={disabled}
      className={`
        ${full ? "w-full" : ""}
        ${ghost
          ? "bg-transparent border border-gray-200 hover:border-gray-400 text-forme-ink text-[11px] tracking-wider"
          : `${disabled ? "bg-gray-300 cursor-default" : "bg-forme-ink hover:bg-forme-charcoal"} text-forme-snow text-xs tracking-[4px]`
        }
        px-8 md:px-12 py-4 uppercase font-body rounded-sm
        transition-all duration-300 cursor-pointer
        disabled:cursor-default
        ${className || ""}
      `}
      {...props}
    >
      {children}
    </button>
  );
}

/* ─── Label ─── */
export function Label({ children }: { children: ReactNode }) {
  return (
    <label className="block text-[10px] tracking-[3px] uppercase opacity-40 mb-2.5 font-body">
      {children}
    </label>
  );
}

/* ─── Input ─── */
export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full px-4 py-3.5 border border-gray-200 bg-white text-[15px]
        font-body text-forme-ink outline-none rounded-sm transition-colors
        focus:border-forme-stone
        ${props.className || ""}`}
    />
  );
}

/* ─── Select ─── */
export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement> & { children: ReactNode }) {
  return (
    <select
      {...props}
      className={`w-full px-4 py-3 border border-gray-200 bg-white text-[13px]
        font-body text-forme-ink outline-none rounded-sm appearance-none cursor-pointer
        focus:border-forme-stone
        ${props.className || ""}`}
    />
  );
}

/* ─── Fade In Wrapper ─── */
export function FadeIn({ children }: { children: ReactNode }) {
  return (
    <div className="fade-in">
      {children}
    </div>
  );
}

/* ─── Page Shell ─── */
export function PageShell({
  children,
  dark = false,
}: {
  children: ReactNode;
  dark?: boolean;
}) {
  return (
    <div
      className={`min-h-screen font-body ${
        dark ? "bg-forme-dark text-forme-snow" : "bg-forme-snow text-forme-ink"
      }`}
    >
      {children}
    </div>
  );
}
