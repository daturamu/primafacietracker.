import type { ReactNode, HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hover?: boolean;
  glass?: boolean;
}

export function Card({
  children,
  className = "",
  hover = false,
  glass = false,
  ...props
}: CardProps) {
  return (
    <div
      className={`
        bg-white rounded-2xl shadow-md p-6 border border-neutral-100
        ${hover ? "card-hover" : ""}
        ${glass ? "glass" : ""}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}