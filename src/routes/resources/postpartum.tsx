import { Link } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/resources/postpartum")({
  component: Postpartum,
});

function Postpartum() {
  return (
    <div className="px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-3xl">
        <span className="inline-block rounded-full bg-rose-200 px-3 py-1 text-xs font-medium text-rose-800">
          Postpartum
        </span>
        <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
          Postpartum care
        </h1>
        <p className="mt-4 text-lg text-gray-600">
          Navigating the first year after childbirth. You deserve support for
          your physical and emotional health.
        </p>

        <div className="mt-12 space-y-8">
          {[
            {
              title: "Postpartum depression & anxiety",
              content:
                "Postpartum depression (PPD) affects approximately 1 in 5 women. Symptoms can include persistent sadness, anxiety, fatigue, and difficulty bonding with your baby. It's treatable, and you're not alone. Herwell can connect you with specialists trained in perinatal mental health.",
            },
            {
              title: "Lactation & breastfeeding support",
              content:
                "Breastfeeding can come with challenges — from latching difficulties to low milk supply. International Board Certified Lactation Consultants (IBCLCs) can provide personalized support. Herwell helps you find lactation specialists near you.",
            },
            {
              title: "Physical recovery",
              content:
                "Your body goes through significant changes during pregnancy and birth. Pelvic floor therapy, cesarean recovery care, and diastasis recti management are all important parts of postpartum recovery. We can match you with specialists who understand these needs.",
            },
            {
              title: "The 12-month follow-up window",
              content:
                "Medicaid covers postpartum care for 12 months after birth — but many women don't know this or miss their follow-up appointments. Herwell tracks your coverage window and reminds you of important check-ups.",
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
            Find postpartum support
          </Link>
        </div>
      </div>
    </div>
  );
}