import { Link } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "~/components/Button";
import { Input } from "~/components/Input";

export const Route = createFileRoute("/login")({
  component: Login,
});

function Login() {
  return (
    <div className="flex min-h-[calc(100dvh-64px)] items-center justify-center px-6 py-24">
      <div className="w-full max-w-md">
        <div className="rounded-xl border border-neutral-200 bg-white p-8 shadow-md sm:p-12">
          <div className="text-center">
            <img src="/logo.svg" alt="Herwell" className="mx-auto h-12 w-12" />
            <h1 className="mt-6 text-2xl font-bold text-brand-800">
              Welcome to Herwell
            </h1>
            <p className="mt-2 text-sm text-neutral-500">
              Sign in or create your account to get started.
            </p>
          </div>

          <form
            className="mt-8 space-y-5"
            onSubmit={(e) => e.preventDefault()}
          >
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
            />
            <Button variant="primary" size="lg" className="w-full">
              Sign in
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-neutral-500">
              Don't have an account?{" "}
              <Link
                to="/onboarding"
                className="font-medium text-brand-600 hover:text-brand-700"
              >
                Sign up
              </Link>
            </p>
          </div>

          <div className="mt-8">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-neutral-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-white px-4 text-neutral-400">
                  Or continue as
                </span>
              </div>
            </div>
            <Link to="/survey">
              <Button variant="secondary" size="lg" className="mt-4 w-full">
                <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                </svg>
                Anonymous (no account needed)
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}