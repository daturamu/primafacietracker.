import { Link } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/features")({
  component: Features,
});

function Features() {
  return (
    <div className="px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            All features
          </h1>
          <p className="mt-4 text-lg text-gray-600">
            Everything you need to navigate postpartum and menopause care with
            confidence.
          </p>
        </div>

        <div className="mt-16 grid gap-12">
          {[
            {
              title: "Specialist matching",
              description:
                "Our intelligent matching system connects you with providers who are actually trained in postpartum or menopause care. Search by location, specialty, and insurance. Filter by what matters most to you.",
              highlights: [
                "Postpartum-trained OB/GYNs and midwives",
                "Menopause-certified practitioners (NCMP)",
                "Lactation consultants and pelvic floor therapists",
                "Insurance and telehealth filters",
              ],
            },
            {
              title: "Visit summaries",
              description:
                "After every appointment, receive a plain-language summary of what happened. No more trying to remember complex medical instructions or relying on outdated notes.",
              highlights: [
                "AI-generated summaries reviewed by clinicians",
                "Key takeaways and action items highlighted",
                "Medication changes tracked automatically",
                "Shareable with family or caregivers",
              ],
            },
            {
              title: "Medication & check-up tracking",
              description:
                "Stay on top of your care plan with smart reminders and tracking. Never miss a dose or a follow-up appointment again.",
              highlights: [
                "Daily medication reminders",
                "Check-up schedule aligned with your care plan",
                "Adherence tracking and progress reports",
                "Integration with pharmacy and provider calendars",
              ],
            },
            {
              title: "Appointment preparation",
              description:
                "Walk into every appointment prepared and confident. Our guided prep tools help you get the most out of every visit.",
              highlights: [
                "Personalized question lists for your condition",
                "Checklist of what to bring and discuss",
                "Symptom journal to share with your provider",
                "Pre-visit summary to review your history",
              ],
            },
            {
              title: "Resource library",
              description:
                "Evidence-based guides and resources for every stage of your health journey. Written by clinicians and reviewed by people who've been there.",
              highlights: [
                "Postpartum depression and anxiety guides",
                "Menopause symptom management resources",
                "PCOS, keloids, and condition-specific content",
                "Community stories and peer support",
              ],
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-gray-100 bg-white p-8 sm:p-12"
            >
              <h2 className="text-2xl font-bold">{feature.title}</h2>
              <p className="mt-3 max-w-3xl text-gray-600">
                {feature.description}
              </p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {feature.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2 text-sm">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-100 text-xs text-rose-600">
                      ✓
                    </span>
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <Link
            to="/login"
            className="rounded-full bg-gradient-to-r from-rose-500 to-purple-600 px-8 py-3 text-base font-medium text-white shadow-lg shadow-rose-200 transition-all hover:shadow-xl"
          >
            Get started free
          </Link>
        </div>
      </div>
    </div>
  );
}