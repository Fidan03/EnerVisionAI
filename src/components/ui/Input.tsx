import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  id?: string;
  className?: string;
  type?: string;
  required?: boolean;
  value?: any;
  onChange?: (e: any) => void;
}

export function Input({
  label,
  error,
  id,
  className = "",
  type = "text",
  required,
  ...props
}: InputProps) {
  return (
    <div className={`w-full flex flex-col space-y-1 ${className}`}>
      {label && (
        <label htmlFor={id} className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center">
          <span>{label}</span>
          {required && <span className="text-rose-550 ml-1 font-bold">*</span>}
        </label>
      )}
      <input
        id={id}
        type={type}
        className={`w-full px-3.5 py-2.5 text-xs text-slate-900 bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-slate-300 transition-all font-sans font-medium placeholder-slate-400 ${
          error ? 'border-rose-400 focus:ring-rose-200' : 'hover:border-slate-300'
        }`}
        {...props}
      />
      {error && <p className="text-[10px] text-rose-500 font-bold">{error}</p>}
    </div>
  );
}
export default Input;
