import { Link } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
  component: About,
});

function About() {
  return (
    <div className="px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            About Herwell
          </h1>

          <div className="mt-8 space-y-6 text-lg leading-relaxed text-gray-600">
            <p>
              Herwell was founded to address a broken reality: women's health
              care is fragmented, under-resourced, and too often dismissive of
              the people who need it most.
            </p>
            <p>
              Postpartum and menopause are two of the most transformative
              periods in a woman's life — yet both are chronically
              under-supported. Fewer than 20% of OB/GYNs are trained in
              menopause care. Black women are three times more likely to die
              from pregnancy-related causes than white women. And countless
              women leave appointments confused about what they were told or
              what to do next.
            </p>
            <p>
              We built Herwell to change that. Our platform connects you to
              specialists who are actually trained in your specific needs,
              tracks your medications and check-ups, and generates
              plain-language summaries of every visit — so nothing gets lost
              between appointments.
            </p>
          </div>

          <h2 className="mt-16 text-2xl font-bold">Our mission</h2>
          <p className="mt-4 text-lg leading-relaxed text-gray-600">
            To make every woman's health journey feel supported, clear, and
            equitable — starting with the communities who have been most
            underserved.
          </p>

          <h2 className="mt-16 text-2xl font-bold">Our values</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {[
              {
                title: "Trust",
                description:
                  "HIPAA-compliant by design. Your data belongs to you, and we treat it with the care it deserves.",
              },
              {
                title: "Equity",
                description:
                  "We center the experiences of Black women and other marginalized communities in everything we build.",
              },
              {
                title: "Clarity",
                description:
                  "Medical information should empower, not confuse. We translate complexity into plain language.",
              },
              {
                title: "Community",
                description:
                  "Health is personal, but it doesn't have to be solitary. We connect you to support that understands.",
              },
            ].map((value) => (
              <div
                key={value.title}
                className="rounded-xl border border-gray-100 bg-white p-6"
              >
                <h3 className="font-semibold text-rose-600">{value.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-500">
                  {value.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-16 text-center">
            <Link
              to="/login"
              className="rounded-full bg-gradient-to-r from-rose-500 to-purple-600 px-8 py-3 text-base font-medium text-white shadow-lg shadow-rose-200 transition-all hover:shadow-xl"
            >
              Join Herwell
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}