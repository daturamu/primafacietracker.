import type { ButtonHTMLAttributes, ReactNode } from "react";

const variants = {
  primary:
    "bg-brand-500 text-white hover:bg-brand-600 focus:ring-brand-300 shadow-md hover:shadow-lg",
  secondary:
    "bg-transparent text-brand-600 border-2 border-brand-200 hover:bg-brand-50 hover:border-brand-300",
  ghost: "bg-transparent text-brand-600 hover:bg-brand-50",
  accent: "bg-accent-500 text-white hover:bg-accent-600 shadow-md hover:shadow-lg",
  destructive: "bg-wellness-rose text-white hover:bg-red-600",
};

const sizes = {
  sm: "px-4 py-1.5 text-sm rounded-xl",
  md: "px-6 py-2.5 text-base rounded-xl",
  lg: "px-8 py-3.5 text-lg rounded-2xl",
};

type ButtonVariant = keyof typeof variants;
type ButtonSize = keyof typeof sizes;

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`
        inline-flex items-center justify-center font-semibold
        transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]} ${sizes[size]} ${className}
      `}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}