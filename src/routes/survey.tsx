import { Link } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/survey")({
  component: Survey,
});

function Survey() {
  return (
    <div className="px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-2xl">
        <div className="text-center">
          <span className="inline-block rounded-full border border-rose-200 bg-rose-50 px-4 py-1.5 text-xs font-medium text-rose-700">
            Anonymous
          </span>
          <h1 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">
            Health survey
          </h1>
          <p className="mt-4 text-lg text-gray-600">
            Tell us about your health needs and we'll recommend the right
            resources and specialists for you. No account required — your
            responses are anonymous.
          </p>
        </div>

        <form
          className="mt-12 space-y-8"
          onSubmit={(e) => e.preventDefault()}
        >
          {/* Stage of life */}
          <fieldset>
            <legend className="text-lg font-semibold">
              What stage of life are you navigating?
            </legend>
            <div className="mt-4 space-y-3">
              {[
                "Postpartum (within the first year after birth)",
                "Perimenopause / Menopause",
                "Both postpartum and menopause",
                "Neither — I'm exploring for someone else",
                "Prefer not to say",
              ].map((option) => (
                <label
                  key={option}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4 transition-colors hover:border-rose-200 hover:bg-rose-50"
                >
                  <input
                    type="radio"
                    name="stage"
                    className="h-4 w-4 accent-rose-500"
                  />
                  <span className="text-sm">{option}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* Conditions */}
          <fieldset>
            <legend className="text-lg font-semibold">
              Which conditions are you interested in learning more about?
            </legend>
            <div className="mt-4 space-y-3">
              {[
                "Postpartum depression & anxiety",
                "Lactation & breastfeeding",
                "Menopause symptom management",
                "PCOS",
                "Keloids & scar care",
                "Pelvic floor health",
                "Bone health",
                "Other",
              ].map((option) => (
                <label
                  key={option}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4 transition-colors hover:border-rose-200 hover:bg-rose-50"
                >
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-rose-500"
                  />
                  <span className="text-sm">{option}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* Submit */}
          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-rose-500 to-purple-600 px-8 py-3 text-base font-medium text-white shadow-lg shadow-rose-200 transition-all hover:shadow-xl"
          >
            Get personalized recommendations
          </button>
          <p className="text-center text-xs text-gray-400">
            Your responses are anonymous and not stored with any personal
            identifiers.
          </p>
        </form>
      </div>
    </div>
  );
}