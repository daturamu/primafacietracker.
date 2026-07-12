import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Logo } from "./Logo";

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/specialists", label: "Find a Specialist" },
    { to: "/dashboard", label: "Dashboard" },
    { to: "/resources", label: "Resources" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/20 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
        <Logo variant="full" />

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              activeOptions={{ exact: link.to === "/" }}
              activeProps={{ className: "text-accent-500 font-semibold" }}
              inactiveProps={{
                className: "text-neutral-600 hover:text-brand-600",
              }}
              className="text-sm transition-colors"
            >
              {link.label}
            </Link>
          ))}
          <Link
            to="/onboarding"
            className="rounded-xl bg-brand-500 px-5 py-2 text-sm font-semibold text-white shadow-md transition-all hover:bg-brand-600 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-brand-300 focus:ring-offset-2"
          >
            Get Started
          </Link>
        </nav>

        {/* Mobile hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="flex flex-col gap-1.5 md:hidden"
          aria-label="Toggle navigation"
        >
          <span className={`block h-0.5 w-6 bg-neutral-800 transition-transform ${mobileOpen ? "translate-y-2 rotate-45" : ""}`} />
          <span className={`block h-0.5 w-6 bg-neutral-800 transition-opacity ${mobileOpen ? "opacity-0" : ""}`} />
          <span className={`block h-0.5 w-6 bg-neutral-800 transition-transform ${mobileOpen ? "-translate-y-2 -rotate-45" : ""}`} />
        </button>
      </div>

      {mobileOpen && (
        <nav className="border-t border-neutral-100 bg-white/95 backdrop-blur-md px-6 pb-6 pt-4 md:hidden">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)} className="text-sm font-medium text-neutral-700 hover:text-brand-600">
                {link.label}
              </Link>
            ))}
            <Link to="/onboarding" onClick={() => setMobileOpen(false)} className="mt-2 rounded-xl bg-brand-500 px-5 py-2.5 text-center text-sm font-semibold text-white">
              Get Started
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}