import { Link } from "@tanstack/react-router";

export function Logo({
  variant = "full",
  className = "",
  link = true,
}: {
  variant?: "full" | "icon" | "wordmark";
  className?: string;
  link?: boolean;
}) {
  const content = () => {
    if (variant === "icon") {
      return (
        <img src="/logo.svg" alt="Herwell" className={`h-8 w-8 ${className}`} />
      );
    }
    if (variant === "wordmark") {
      return (
        <span className={`text-2xl font-bold text-brand-800 tracking-tight ${className}`}>
          Herwell
        </span>
      );
    }
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <img src="/logo.svg" alt="" className="h-8 w-8" />
        <span className="text-xl font-bold text-brand-800 tracking-tight">
          Herwell
        </span>
      </div>
    );
  };

  if (link) {
    return <Link to="/">{content()}</Link>;
  }
  return content();
}