import { Link } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  component: Privacy,
});

function Privacy() {
  return (
    <div className="px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Privacy Policy
        </h1>
        <div className="mt-8 space-y-6 text-gray-600 leading-relaxed">
          <p>
            Herwell is committed to protecting your privacy. This policy
            explains how we collect, use, and safeguard your information when
            you use our platform.
          </p>
          <h2 className="text-xl font-semibold text-gray-900">
            HIPAA Compliance
          </h2>
          <p>
            Herwell is designed to be HIPAA-compliant. We implement
            administrative, physical, and technical safeguards to protect your
            protected health information (PHI). All health data is encrypted at
            rest and in transit.
          </p>
          <h2 className="text-xl font-semibold text-gray-900">
            Data Collection
          </h2>
          <p>
            We collect only the information necessary to provide our services:
            account information (email, name), health information you choose to
            share (symptoms, conditions, medications), and usage data to improve
            the platform.
          </p>
          <h2 className="text-xl font-semibold text-gray-900">
            Your Rights
          </h2>
          <p>
            You have the right to access, correct, or delete your personal data
            at any time. You can request a copy of your data or ask us to stop
            processing it. Contact us at privacy@herwell.com.
          </p>
          <p className="text-sm text-gray-500">
            Last updated: July 2026
          </p>
        </div>
      </div>
    </div>
  );
}