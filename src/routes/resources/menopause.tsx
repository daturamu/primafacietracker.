import { Link } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/resources/menopause")({
  component: MenopauseResource,
});

function MenopauseResource() {
  return (
    <div className="px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-3xl">
        <span className="inline-block rounded-full bg-purple-200 px-3 py-1 text-xs font-medium text-purple-800">
          Menopause
        </span>
        <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
          Menopause care
        </h1>
        <p className="mt-4 text-lg text-gray-600">
          Thriving through the menopausal transition with the right support and
          information.
        </p>

        <div className="mt-12 space-y-8">
          {[
            {
              title: "Symptom management",
              content:
                "Hot flashes, night sweats, mood changes, sleep disturbances — menopause symptoms vary widely. Fewer than 20% of OB/GYNs are trained in menopause care. Herwell helps you find specialists who are certified in menopause management (NCMP) and stay current on the latest treatments.",
            },
            {
              title: "Hormone therapy options",
              content:
                "Menopausal hormone therapy (MHT) can be effective for managing symptoms, but it's not right for everyone. We provide evidence-based information to help you discuss options with your provider, including systemic and local hormone therapy, as well as non-hormonal alternatives.",
            },
            {
              title: "Bone health & osteoporosis",
              content:
                "The decline in estrogen during menopause accelerates bone loss, increasing the risk of osteoporosis. Regular bone density screenings, calcium and vitamin D intake, and weight-bearing exercise are essential. We track your check-up schedule and remind you of screenings.",
            },
            {
              title: "Cardiovascular health",
              content:
                "Heart disease risk increases after menopause. Monitoring blood pressure, cholesterol, and maintaining heart-healthy habits become even more important. Herwell helps you stay on top of cardiovascular screenings and lifestyle recommendations.",
            },
          ].map((section) => (
            <div
              key={section.title}
              className="rounded-2xl border border-gray-100 bg-white p-8"
            >
              <h2 className="text-xl font-bold">{section.title}</h2>
              <p className="mt-3 leading-relaxed text-gray-600">
                {section.content}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            to="/login"
            className="rounded-full bg-gradient-to-r from-rose-500 to-purple-600 px-8 py-3 text-base font-medium text-white shadow-lg shadow-rose-200 transition-all hover:shadow-xl"
          >
            Find menopause support
          </Link>
        </div>
      </div>
    </div>
  );
}