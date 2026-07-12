import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

export function Input({
  label,
  helperText,
  error,
  className = "",
  id,
  ...props
}: InputProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-semibold text-neutral-700">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`
          rounded-xl border-2 px-4 py-2.5 text-base
          focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-brand-400
          placeholder:text-neutral-400 transition-all
          ${error ? "border-wellness-rose" : "border-neutral-200 hover:border-neutral-300"}
          ${className}
        `}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
        {...props}
      />
      {helperText && !error && (
        <p id={`${inputId}-helper`} className="text-xs text-neutral-400">{helperText}</p>
      )}
      {error && (
        <p id={`${inputId}-error`} className="text-xs text-wellness-rose font-medium" role="alert">{error}</p>
      )}
    </div>
  );
}