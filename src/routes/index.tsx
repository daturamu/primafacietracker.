import { Link } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "~/components/Button";
import { Card } from "~/components/Card";
import { AnimateOnScroll } from "~/components/AnimateOnScroll";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="hero-gradient relative overflow-hidden px-6 pb-20 pt-20 sm:pb-32 sm:pt-28">
        <div className="mx-auto max-w-7xl">
          <AnimateOnScroll>
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-block rounded-full bg-brand-100 px-4 py-1.5 text-xs font-semibold text-brand-700">
                Healthcare that sees you
              </span>
              <h1 className="mt-6 text-5xl font-extrabold tracking-tight text-brand-900 sm:text-6xl lg:text-7xl leading-[1.1]">
                Your health journey,{" "}
                <span className="gradient-text">guided with care</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-neutral-600 sm:text-xl">
                We connect you to specialists who understand postpartum and
                menopause — because your health journey is unique.
              </p>
              <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link to="/onboarding">
                  <Button variant="primary" size="lg">
                    Find Your Care →
                  </Button>
                </Link>
                <Link to="/resources">
                  <Button variant="ghost" size="lg">
                    Explore Resources
                  </Button>
                </Link>
              </div>
            </div>
          </AnimateOnScroll>

          {/* Trust indicators */}
          <AnimateOnScroll delay={200}>
            <div className="mx-auto mt-16 max-w-2xl text-center">
              <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-sm text-neutral-500">
                <span className="flex items-center gap-2">
                  <svg className="h-5 w-5 text-wellness-green" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                  </svg>
                  HIPAA-compliant
                </span>
                <span className="flex items-center gap-2">
                  <svg className="h-5 w-5 text-accent-500" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                  </svg>
                  Culturally informed care
                </span>
                <span className="flex items-center gap-2">
                  <svg className="h-5 w-5 text-brand-500" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
                  </svg>
                  Plain-language summaries
                </span>
              </div>
            </div>
          </AnimateOnScroll>
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────────────────── */}
      <section className="gradient-bg px-6 py-24 sm:py-32" id="how-it-works">
        <div className="mx-auto max-w-7xl">
          <AnimateOnScroll>
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-block rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700 uppercase tracking-wider">
                How it works
              </span>
              <h2 className="mt-4">Three simple steps</h2>
              <p className="mt-4 text-lg text-neutral-600">
                From finding the right specialist to staying on track — we're
                with you every step.
              </p>
            </div>
          </AnimateOnScroll>

          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {[
              {
                icon: "📋",
                title: "Tell us about your needs",
                description: "Share your health focus — postpartum, menopause, or both — and we'll personalize your experience.",
              },
              {
                icon: "🔍",
                title: "We match you with a trained specialist",
                description: "Our network includes providers trained in postpartum depression screening, menopause management, lactation support, and more.",
              },
              {
                icon: "📊",
                title: "Stay on track with visit summaries & med tracking",
                description: "Receive plain-language visit summaries, medication reminders, and check-up alerts tied to your care plan.",
              },
            ].map((step, i) => (
              <AnimateOnScroll key={step.title} delay={(i + 1) * 100}>
                <Card hover className="text-center p-8">
                  <span className="text-5xl">{step.icon}</span>
                  <h3 className="mt-6 text-xl font-bold text-brand-800">
                    {step.title}
                  </h3>
                  <p className="mt-4 text-base leading-relaxed text-neutral-500">
                    {step.description}
                  </p>
                </Card>
              </AnimateOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonial ──────────────────────────────────────────────── */}
      <section className="px-6 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl">
          <AnimateOnScroll>
            <div className="mx-auto max-w-4xl">
              <blockquote className="rounded-2xl border border-neutral-100 bg-white p-10 text-center shadow-md sm:p-14">
                <p className="text-2xl leading-relaxed text-neutral-700 sm:text-3xl font-medium">
                  "I finally found a menopause specialist who listened. Herwell
                  made it so easy to find someone who actually gets it."
                </p>
                <footer className="mt-8 text-base font-semibold text-accent-500">
                  — Sarah, Herwell user
                </footer>
              </blockquote>

              <div className="mt-12 grid gap-6 sm:grid-cols-2">
                {[
                  "Trained in postpartum and menopause care",
                  "Plain-language visit summaries",
                  "Medication & check-up tracking",
                  "Culturally informed care",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <svg className="h-6 w-6 flex-shrink-0 text-wellness-green" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-lg text-neutral-700">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </AnimateOnScroll>
        </div>
      </section>

      {/* ── Specialist Preview ────────────────────────────────────────── */}
      <section className="gradient-bg px-6 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl">
          <AnimateOnScroll>
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-block rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700 uppercase tracking-wider">
                Find your care
              </span>
              <h2 className="mt-4">Specialists near you</h2>
              <p className="mt-4 text-lg text-neutral-600">
                Search our network of postpartum- and menopause-trained providers.
              </p>
            </div>
          </AnimateOnScroll>

          <div className="mx-auto mt-10 max-w-2xl">
            <div className="flex gap-3">
              <input
                type="text"
                placeholder="Enter ZIP code"
                className="flex-1 rounded-2xl border-2 border-neutral-200 px-5 py-3.5 text-base focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-brand-400 hover:border-neutral-300 transition-all"
              />
              <select className="rounded-2xl border-2 border-neutral-200 px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-brand-400">
                <option>Postpartum</option>
                <option>Menopause</option>
                <option>Both</option>
              </select>
              <Link to="/specialists">
                <Button variant="primary" size="lg">Search</Button>
              </Link>
            </div>
          </div>

          <div className="mt-14 grid gap-8 sm:grid-cols-3">
            {[
              { name: "Dr. Amara Okonkwo", specialty: "OB/GYN, Menopause Specialist", rating: "★★★★☆", reviews: 24, distance: "2.3 mi", initials: "AO" },
              { name: "Dr. Simone Carter", specialty: "OB/GYN, Postpartum Specialist", rating: "★★★★★", reviews: 42, distance: "5.1 mi", initials: "SC" },
              { name: "Dr. Patricia Lee", specialty: "CNM, Postpartum & Lactation", rating: "★★★★☆", reviews: 18, distance: "3.8 mi", initials: "PL" },
            ].map((doc, i) => (
              <AnimateOnScroll key={doc.name} delay={(i + 1) * 100}>
                <Card hover className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-xl font-bold text-brand-600">
                      {doc.initials}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-lg font-bold text-brand-800">{doc.name}</h3>
                      <p className="text-sm text-neutral-500">{doc.specialty}</p>
                      <p className="text-sm text-accent-500 font-medium">{doc.rating} <span className="text-neutral-400 font-normal">({doc.reviews})</span></p>
                      <p className="text-xs text-neutral-400 mt-0.5">📍 {doc.distance}</p>
                    </div>
                  </div>
                </Card>
              </AnimateOnScroll>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link to="/specialists">
              <Button variant="secondary" size="lg">
                View All Specialists →
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Stats (Glassmorphism) ────────────────────────────────────── */}
      <section className="px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <AnimateOnScroll>
            <div className="glass rounded-3xl px-8 py-14 sm:p-16">
              <div className="grid gap-10 text-center sm:grid-cols-3">
                <div>
                  <p className="text-4xl font-extrabold text-accent-500 sm:text-5xl">1 in 5</p>
                  <p className="mt-3 text-base text-neutral-600 leading-relaxed">
                    women experience postpartum depression
                  </p>
                </div>
                <div>
                  <p className="text-4xl font-extrabold text-accent-500 sm:text-5xl">{"<20%"}</p>
                  <p className="mt-3 text-base text-neutral-600 leading-relaxed">
                    of OB/GYNs are menopause-trained
                  </p>
                </div>
                <div>
                  <p className="text-4xl font-extrabold text-accent-500 sm:text-5xl">3x</p>
                  <p className="mt-3 text-base text-neutral-600 leading-relaxed">
                    Black women more likely to die from pregnancy-related causes
                  </p>
                </div>
              </div>
            </div>
          </AnimateOnScroll>
        </div>
      </section>

      {/* ── CTA (Gradient + Glass) ───────────────────────────────────── */}
      <section className="cta-gradient px-6 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl">
          <AnimateOnScroll>
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-block rounded-full bg-accent-100 px-4 py-1.5 text-xs font-semibold text-accent-600 uppercase tracking-wider">
                Get started
              </span>
              <h2 className="mt-6 text-4xl sm:text-5xl">
                Ready to take control of your health journey?
              </h2>
              <p className="mt-6 text-lg text-neutral-600 leading-relaxed">
                Join Herwell today. Free to start, with premium features when
                you're ready for more.
              </p>
              <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link to="/onboarding">
                  <Button variant="primary" size="lg">
                    Get Started Free
                  </Button>
                </Link>
                <Link to="/about">
                  <Button variant="ghost" size="lg">
                    Learn More
                  </Button>
                </Link>
              </div>
              <p className="mt-8 text-sm text-neutral-400">
                Free tier includes basic matching and resources. Premium plans
                from $15/month.
              </p>
            </div>
          </AnimateOnScroll>
        </div>
      </section>
    </>
  );
}