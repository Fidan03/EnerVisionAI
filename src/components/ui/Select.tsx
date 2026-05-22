import React from "react";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: string[] | { value: string; label: string }[];
  id?: string;
  className?: string;
  required?: boolean;
  value?: any;
  onChange?: (e: any) => void;
}

export function Select({
  label,
  options,
  id,
  className = "",
  required,
  ...props
}: SelectProps) {
  return (
    <div className={`w-full flex flex-col space-y-1 ${className}`}>
      {label && (
        <label htmlFor={id} className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center">
          <span>{label}</span>
          {required && <span className="text-rose-550 ml-1 font-bold">*</span>}
        </label>
      )}
      <select
        id={id}
        className="w-full px-3.5 py-2.5 text-xs text-slate-900 bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-slate-300 transition-all font-sans font-medium hover:border-slate-300"
        {...props}
      >
        {options.map((opt, idx) => {
          const val = typeof opt === 'string' ? opt : opt.value;
          const text = typeof opt === 'string' ? opt : opt.label;
          return (
            <option key={idx} value={val}>
              {text}
            </option>
          );
        })}
      </select>
    </div>
  );
}
