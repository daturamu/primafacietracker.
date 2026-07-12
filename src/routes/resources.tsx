import { Link } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/resources")({
  component: Resources,
});

function Resources() {
  const categories = [
    {
      title: "Postpartum",
      color: "rose",
      slug: "postpartum",
      description:
        "Navigate the first year after childbirth with confidence.",
      topics: [
        "Postpartum depression & anxiety",
        "Lactation and breastfeeding support",
        "Physical recovery after birth",
        "Pelvic floor health",
        "12-month Medicaid follow-up window",
      ],
    },
    {
      title: "Menopause",
      color: "purple",
      slug: "menopause",
      description: "Understand and manage the menopausal transition.",
      topics: [
        "Symptom management (hot flashes, mood, sleep)",
        "Hormone therapy options",
        "Bone health and osteoporosis prevention",
        "Cardiovascular health",
        "Vaginal and sexual health",
      ],
    },
    {
      title: "PCOS",
      color: "pink",
      slug: "pcos",
      description: "Resources for managing polycystic ovary syndrome.",
      topics: [
        "Understanding PCOS",
        "Fertility and pregnancy",
        "Metabolic health and insulin resistance",
        "Skin and hair changes",
        "Mental health support",
      ],
    },
    {
      title: "Keloids & Scar Care",
      color: "amber",
      slug: "keloids",
      description:
        "Information on keloid formation, treatment, and prevention.",
      topics: [
        "What causes keloids",
        "Treatment options",
        "Prevention after surgery or injury",
        "Skin care for melanin-rich skin",
        "Finding a dermatologist",
      ],
    },
  ];

  return (
    <div className="px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Health resources
          </h1>
          <p className="mt-4 text-lg text-gray-600">
            Evidence-based guides and resources for every stage of your health
            journey. Written by clinicians, reviewed by people who've been
            there.
          </p>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-2">
          {categories.map((cat) => (
            <div
              key={cat.slug}
              className={`card-hover rounded-2xl border border-${cat.color}-100 bg-gradient-to-br from-${cat.color}-50 to-white p-8`}
            >
              <span
                className={`inline-block rounded-full bg-${cat.color}-200 px-3 py-1 text-xs font-medium text-${cat.color}-800`}
              >
                {cat.title}
              </span>
              <p className="mt-3 text-gray-600">{cat.description}</p>
              <ul className="mt-4 space-y-2">
                {cat.topics.map((topic) => (
                  <li
                    key={topic}
                    className={`flex items-center gap-2 text-sm text-gray-600`}
                  >
                    <span
                      className={`text-${cat.color}-500`}
                    >
                      →
                    </span>
                    {topic}
                  </li>
                ))}
              </ul>
              <Link
                to={`/resources/${cat.slug}`}
                className={`mt-6 inline-block text-sm font-medium text-${cat.color}-600 hover:text-${cat.color}-700`}
              >
                Browse resources →
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-16 rounded-2xl bg-gradient-to-br from-rose-600 to-purple-700 p-10 text-center text-white sm:p-16">
          <h2 className="text-2xl font-bold sm:text-3xl">
            Not sure where to start?
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-rose-100">
            Take our anonymous health survey to get personalized resource
            recommendations tailored to your needs.
          </p>
          <Link
            to="/survey"
            className="mt-6 inline-block rounded-full bg-white px-8 py-3 text-base font-medium text-rose-700 transition-all hover:bg-rose-50"
          >
            Take the survey
          </Link>
        </div>
      </div>
    </div>
  );
}