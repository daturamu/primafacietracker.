import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-brand-900 text-white">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Logo variant="full" className="mb-4" link={false} />
            <p className="mt-3 text-sm leading-relaxed text-brand-200">
              Your health navigation platform. Connecting you to specialists who
              understand postpartum and menopause care.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-brand-300">
              Product
            </h3>
            <ul className="space-y-3">
              <li>
                <Link
                  to="/specialists"
                  className="text-sm text-brand-200 transition-colors hover:text-white"
                >
                  Find a Specialist
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard"
                  className="text-sm text-brand-200 transition-colors hover:text-white"
                >
                  Dashboard
                </Link>
              </li>
              <li>
                <Link
                  to="/onboarding"
                  className="text-sm text-brand-200 transition-colors hover:text-white"
                >
                  Get Started
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-brand-300">
              Resources
            </h3>
            <ul className="space-y-3">
              <li>
                <Link
                  to="/resources"
                  className="text-sm text-brand-200 transition-colors hover:text-white"
                >
                  Health Library
                </Link>
              </li>
              <li>
                <Link
                  to="/resources/postpartum"
                  className="text-sm text-brand-200 transition-colors hover:text-white"
                >
                  Postpartum Care
                </Link>
              </li>
              <li>
                <Link
                  to="/resources/menopause"
                  className="text-sm text-brand-200 transition-colors hover:text-white"
                >
                  Menopause Care
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-brand-300">
              Company
            </h3>
            <ul className="space-y-3">
              <li>
                <Link
                  to="/about"
                  className="text-sm text-brand-200 transition-colors hover:text-white"
                >
                  About Us
                </Link>
              </li>
              <li>
                <a
                  href="mailto:hello@herwell.com"
                  className="text-sm text-brand-200 transition-colors hover:text-white"
                >
                  Contact
                </a>
              </li>
              <li>
                <Link
                  to="/privacy"
                  className="text-sm text-brand-200 transition-colors hover:text-white"
                >
                  Privacy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-brand-800 pt-8 text-center text-sm text-brand-400">
          &copy; {currentYear} Herwell. All rights reserved.
        </div>
      </div>
    </footer>
  );
}