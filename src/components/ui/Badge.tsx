import React from "react";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
  variant?: 'emerald' | 'rose' | 'amber' | 'sky' | 'slate';
  className?: string;
}

export function Badge({ children, variant = 'slate', className = "", ...props }: BadgeProps) {
  const styles = {
    slate: "bg-slate-50 text-slate-700 border border-slate-200",
    emerald: "bg-emerald-50 text-emerald-800 border border-emerald-250",
    rose: "bg-rose-50 text-rose-800 border border-rose-150",
    amber: "bg-amber-50 text-amber-850 border border-amber-200",
    sky: "bg-sky-50 text-sky-800 border border-sky-150"
  };

  return (
    <span
      className={`text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-1 rounded-full flex items-center justify-center inline-flex select-none leading-none ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
