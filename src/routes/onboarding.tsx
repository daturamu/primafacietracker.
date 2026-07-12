import { useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "~/components/Button";
import { Input } from "~/components/Input";
import { Logo } from "~/components/Logo";

export const Route = createFileRoute("/onboarding")({
  component: Onboarding,
});

type Step =
  | "welcome"
  | "account"
  | "health-focus"
  | "postpartum-details"
  | "menopause-details"
  | "location"
  | "complete";

function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("welcome");
  const [isAnonymous, setIsAnonymous] = useState(false);

  // Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [careFocus, setCareFocus] = useState("");
  const [birthTiming, setBirthTiming] = useState("");
  const [concerns, setConcerns] = useState<string[]>([]);
  const [menopauseStage, setMenopauseStage] = useState("");
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [zipCode, setZipCode] = useState("");

  const toggleConcern = (item: string) => {
    setConcerns((prev) =>
      prev.includes(item) ? prev.filter((c) => c !== item) : [...prev, item],
    );
  };

  const toggleSymptom = (item: string) => {
    setSymptoms((prev) =>
      prev.includes(item) ? prev.filter((c) => c !== item) : [...prev, item],
    );
  };

  const totalSteps = isAnonymous ? 2 : 4;
  const getStepNumber = (s: Step): number => {
    const order: Step[] = isAnonymous
      ? ["welcome", "health-focus", "location", "complete"]
      : ["welcome", "account", "health-focus", "location", "complete"];
    const idx = order.indexOf(s);
    return idx >= 0 ? idx : 0;
  };

  const progressPercent = (() => {
    const order: Step[] = isAnonymous
      ? ["welcome", "health-focus", "location", "complete"]
      : ["welcome", "account", "health-focus", "postpartum-details", "menopause-details", "location", "complete"];
    const idx = order.indexOf(step);
    if (idx < 0) return 0;
    const denom = isAnonymous ? 3 : 6;
    return Math.round((idx / denom) * 100);
  })();

  const handleContinue = () => {
    switch (step) {
      case "welcome":
        if (isAnonymous) setStep("health-focus");
        else setStep("account");
        break;
      case "account":
        setStep("health-focus");
        break;
      case "health-focus":
        if (careFocus === "Postpartum") setStep("postpartum-details");
        else if (careFocus === "Menopause") setStep("menopause-details");
        else setStep("location");
        break;
      case "postpartum-details":
      case "menopause-details":
        setStep("location");
        break;
      case "location":
        setStep("complete");
        break;
      default:
        break;
    }
  };

  const handleComplete = () => {
    navigate({ to: "/dashboard" });
  };

  return (
    <div className="flex min-h-[calc(100dvh-64px)] items-center justify-center px-6 py-12">
      <div className="w-full max-w-lg">
        {/* Progress bar */}
        {step !== "welcome" && (
          <div className="mb-8">
            <div className="flex items-center justify-between text-xs text-neutral-400 mb-2">
              <span>Step {getStepNumber(step)}</span>
            </div>
            <div className="h-2 w-full rounded-full bg-neutral-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-brand-500 transition-all duration-500"
                style={{ width: `${Math.min(progressPercent, 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* ── Step: Welcome ──────────────────────────────────────────── */}
        {step === "welcome" && (
          <div className="text-center">
            <Logo variant="full" link={false} className="justify-center" />
            <h1 className="mt-8 text-3xl font-bold text-brand-800">
              Welcome to Herwell
            </h1>
            <p className="mt-3 text-neutral-600">
              Your health journey starts here.
            </p>

            <div className="mt-10 space-y-4">
              <Button
                variant="primary"
                size="lg"
                className="w-full"
                onClick={() => {
                  setIsAnonymous(false);
                  setStep("account");
                }}
              >
                Sign Up — It's Free
              </Button>
              <Button
                variant="secondary"
                size="lg"
                className="w-full"
                onClick={() => {
                  setIsAnonymous(true);
                  setStep("health-focus");
                }}
              >
                Continue Anonymously
              </Button>
            </div>

            <p className="mt-6 text-sm text-neutral-500">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-medium text-brand-600 hover:text-brand-700"
              >
                Sign In
              </Link>
            </p>

            <div className="mt-8 space-y-2 text-xs text-neutral-400">
              <p className="flex items-center justify-center gap-1.5">
                <svg className="h-4 w-4 text-wellness-green" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
                Your data is encrypted and private
              </p>
              <p className="flex items-center justify-center gap-1.5">
                <svg className="h-4 w-4 text-wellness-green" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
                HIPAA-compliant security
              </p>
              <p className="flex items-center justify-center gap-1.5">
                <svg className="h-4 w-4 text-wellness-green" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
                You can delete your data anytime
              </p>
            </div>
          </div>
        )}

        {/* ── Step: Create Account ───────────────────────────────────── */}
        {step === "account" && (
          <div>
            <button
              onClick={() => setStep("welcome")}
              className="text-sm text-brand-600 hover:text-brand-700 mb-6"
            >
              ← Back
            </button>
            <h2 className="text-2xl font-bold text-brand-800">
              Create your account
            </h2>

            <div className="mt-6 space-y-5">
              <Input
                label="Email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <div>
                <Input
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Min. 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  helperText="Min. 8 characters, 1 number, 1 special character"
                />
                <label className="mt-1 flex items-center gap-1.5 text-xs text-neutral-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showPassword}
                    onChange={() => setShowPassword(!showPassword)}
                    className="accent-brand-500"
                  />
                  Show password
                </label>
              </div>

              <p className="text-xs text-neutral-400">
                By continuing, you agree to our Terms of Service and Privacy
                Policy.
              </p>

              <Button
                variant="primary"
                size="lg"
                className="w-full"
                onClick={handleContinue}
              >
                Continue →
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-neutral-200" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="bg-white px-4 text-neutral-400">
                    Or continue with
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="secondary" className="flex-1">
                  Google
                </Button>
                <Button variant="secondary" className="flex-1">
                  Apple
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* ── Step: Health Focus ─────────────────────────────────────── */}
        {step === "health-focus" && (
          <div>
            <button
              onClick={() =>
                isAnonymous ? setStep("welcome") : setStep("account")
              }
              className="text-sm text-brand-600 hover:text-brand-700 mb-6"
            >
              ← Back
            </button>
            <h2 className="text-2xl font-bold text-brand-800">
              Tell us a little about yourself
            </h2>
            <p className="mt-2 text-neutral-500">
              This helps us personalize your experience.
            </p>

            <div className="mt-6 space-y-3">
              {[
                "Postpartum care (up to 12 months after birth)",
                "Menopause care (perimenopause, menopause, beyond)",
                "I'm not sure yet / Explore general resources",
              ].map((option) => (
                <label
                  key={option}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition-colors ${
                    careFocus === option
                      ? "border-brand-400 bg-brand-50"
                      : "border-neutral-200 hover:border-brand-200"
                  }`}
                >
                  <input
                    type="radio"
                    name="careFocus"
                    value={option}
                    checked={careFocus === option}
                    onChange={(e) => setCareFocus(e.target.value)}
                    className="accent-brand-500"
                  />
                  <span className="text-sm">{option}</span>
                </label>
              ))}
            </div>

            <div className="mt-8 space-y-3">
              <Button
                variant="primary"
                size="lg"
                className="w-full"
                onClick={handleContinue}
                disabled={!careFocus}
              >
                Continue →
              </Button>
              <Button
                variant="ghost"
                size="lg"
                className="w-full"
                onClick={() => setStep("location")}
              >
                Skip and explore
              </Button>
            </div>
          </div>
        )}

        {/* ── Step: Postpartum Details ───────────────────────────────── */}
        {step === "postpartum-details" && (
          <div>
            <button
              onClick={() => setStep("health-focus")}
              className="text-sm text-brand-600 hover:text-brand-700 mb-6"
            >
              ← Back
            </button>
            <h2 className="text-2xl font-bold text-brand-800">
              A few questions about your postpartum journey
            </h2>

            <div className="mt-6">
              <label className="text-sm font-medium text-neutral-700">
                How long ago did you give birth?
              </label>
              <div className="mt-2 grid grid-cols-2 gap-3">
                {[
                  "Less than 6 weeks",
                  "6-12 weeks",
                  "3-6 months",
                  "6-12 months",
                ].map((opt) => (
                  <label
                    key={opt}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm transition-colors ${
                      birthTiming === opt
                        ? "border-brand-400 bg-brand-50"
                        : "border-neutral-200 hover:border-brand-200"
                    }`}
                  >
                    <input
                      type="radio"
                      name="birthTiming"
                      value={opt}
                      checked={birthTiming === opt}
                      onChange={(e) => setBirthTiming(e.target.value)}
                      className="accent-brand-500"
                    />
                    {opt}
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <label className="text-sm font-medium text-neutral-700">
                Any of these concerns? (select all that apply)
              </label>
              <div className="mt-2 space-y-2">
                {[
                  "Mood changes / feeling down",
                  "Breastfeeding challenges",
                  "Sleep issues",
                  "Pelvic floor concerns",
                  "Body changes / self-image",
                ].map((opt) => (
                  <label
                    key={opt}
                    className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm transition-colors ${
                      concerns.includes(opt)
                        ? "border-brand-400 bg-brand-50"
                        : "border-neutral-200 hover:border-brand-200"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={concerns.includes(opt)}
                      onChange={() => toggleConcern(opt)}
                      className="accent-brand-500"
                    />
                    {opt}
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-8 space-y-3">
              <Button
                variant="primary"
                size="lg"
                className="w-full"
                onClick={handleContinue}
              >
                Continue →
              </Button>
              <Button
                variant="ghost"
                size="lg"
                className="w-full"
                onClick={() => setStep("location")}
              >
                Skip
              </Button>
            </div>
          </div>
        )}

        {/* ── Step: Menopause Details ────────────────────────────────── */}
        {step === "menopause-details" && (
          <div>
            <button
              onClick={() => setStep("health-focus")}
              className="text-sm text-brand-600 hover:text-brand-700 mb-6"
            >
              ← Back
            </button>
            <h2 className="text-2xl font-bold text-brand-800">
              About your menopause journey
            </h2>

            <div className="mt-6">
              <label className="text-sm font-medium text-neutral-700">
                Which stage best describes you?
              </label>
              <div className="mt-2 grid grid-cols-2 gap-3">
                {[
                  "Perimenopause",
                  "Menopause",
                  "Postmenopause",
                  "I'm not sure",
                ].map((opt) => (
                  <label
                    key={opt}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm transition-colors ${
                      menopauseStage === opt
                        ? "border-brand-400 bg-brand-50"
                        : "border-neutral-200 hover:border-brand-200"
                    }`}
                  >
                    <input
                      type="radio"
                      name="menopauseStage"
                      value={opt}
                      checked={menopauseStage === opt}
                      onChange={(e) => setMenopauseStage(e.target.value)}
                      className="accent-brand-500"
                    />
                    {opt}
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <label className="text-sm font-medium text-neutral-700">
                Symptoms you're experiencing (select all that apply):
              </label>
              <div className="mt-2 space-y-2">
                {[
                  "Hot flashes / night sweats",
                  "Sleep disturbances",
                  "Mood changes",
                  "Brain fog / memory issues",
                  "Weight changes",
                  "Vaginal dryness",
                ].map((opt) => (
                  <label
                    key={opt}
                    className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm transition-colors ${
                      symptoms.includes(opt)
                        ? "border-brand-400 bg-brand-50"
                        : "border-neutral-200 hover:border-brand-200"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={symptoms.includes(opt)}
                      onChange={() => toggleSymptom(opt)}
                      className="accent-brand-500"
                    />
                    {opt}
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-8 space-y-3">
              <Button
                variant="primary"
                size="lg"
                className="w-full"
                onClick={handleContinue}
              >
                Continue →
              </Button>
              <Button
                variant="ghost"
                size="lg"
                className="w-full"
                onClick={() => setStep("location")}
              >
                Skip
              </Button>
            </div>
          </div>
        )}

        {/* ── Step: Location & Preferences ───────────────────────────── */}
        {step === "location" && (
          <div>
            <button
              onClick={() => {
                if (careFocus === "Postpartum") setStep("postpartum-details");
                else if (careFocus === "Menopause") setStep("menopause-details");
                else setStep("health-focus");
              }}
              className="text-sm text-brand-600 hover:text-brand-700 mb-6"
            >
              ← Back
            </button>
            <h2 className="text-2xl font-bold text-brand-800">
              Where are you located?
            </h2>
            <p className="mt-2 text-neutral-500">
              We'll find specialists near you.
            </p>

            <div className="mt-6 space-y-5">
              <Input
                label="ZIP Code"
                type="text"
                placeholder="90210"
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value)}
              />

              <div>
                <p className="text-sm font-medium text-neutral-700 mb-2">
                  Preferences:
                </p>
                <div className="space-y-2">
                  {[
                    "Virtual / telehealth appointments",
                    "In-person visits",
                    "LGBTQ+ affirming providers",
                    "Black / women of color providers preferred",
                    "Sliding scale / accepts my insurance",
                  ].map((opt) => (
                    <label
                      key={opt}
                      className="flex cursor-pointer items-center gap-3 rounded-lg border border-neutral-200 p-3 text-sm hover:border-brand-200"
                    >
                      <input
                        type="checkbox"
                        className="accent-brand-500"
                      />
                      {opt}
                    </label>
                  ))}
                </div>
              </div>

              <Button
                variant="primary"
                size="lg"
                className="w-full"
                onClick={handleContinue}
              >
                {isAnonymous ? "Explore Resources →" : "Find My Care →"}
              </Button>
            </div>
          </div>
        )}

        {/* ── Step: Complete ─────────────────────────────────────────── */}
        {step === "complete" && (
          <div className="text-center">
            <span className="text-6xl">🎉</span>
            <h1 className="mt-6 text-3xl font-bold text-brand-800">
              {isAnonymous
                ? "Welcome to Herwell!"
                : "Welcome to Herwell!"}
            </h1>
            <p className="mt-3 text-neutral-600">
              Here's what we recommend next:
            </p>

            <div className="mt-8 space-y-3 text-left">
              {[
                "Complete your profile",
                "Find a specialist",
                "Set up medication tracking",
              ].map((item, i) => (
                <div
                  key={item}
                  className="flex items-center gap-3 rounded-lg border border-neutral-200 p-4"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-600">
                    {i + 1}
                  </span>
                  <span className="text-sm text-neutral-700">{item}</span>
                  <span className="ml-auto text-xs text-neutral-400">——</span>
                </div>
              ))}
            </div>

            <Button
              variant="primary"
              size="lg"
              className="mt-8 w-full"
              onClick={handleComplete}
            >
              Let's Get Started →
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}