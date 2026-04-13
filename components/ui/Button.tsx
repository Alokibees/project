"use client";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
  loading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, Props>(
  ({ variant = "primary", size = "md", loading, children, className = "", disabled, ...props }, ref) => {
    const v = {
      primary: "bg-[#c0392b] text-white hover:bg-[#a93226]",
      secondary: "bg-white text-[#1d1d1f] border border-[#e5e5ea] hover:bg-[#f5f5f7]",
      ghost: "bg-transparent text-[#1d1d1f] hover:bg-[#f5f5f7]",
      danger: "bg-red-50 text-red-600 border border-red-200 hover:bg-red-100",
    };
    const s = { sm: "text-sm px-3 py-1.5", md: "text-[.9375rem] px-5 py-2" };
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={`inline-flex items-center justify-center gap-1.5 font-medium rounded-[980px] transition-all cursor-pointer disabled:opacity-50 active:scale-[.98] ${v[variant]} ${s[size]} ${className}`}
        {...props}
      >
        {loading && <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
export default Button;
