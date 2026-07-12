import { createFileRoute, useParams } from "@tanstack/react-router";
import { Header } from "~/components/Header";
import { Footer } from "~/components/Footer";

export const Route = createFileRoute("/appointments/$id/prep")({
  component: AppointmentPrep,
});

function AppointmentPrep() {
  const { id } = useParams({ from: Route });
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 px-6 py-12">
        <div className="mx-auto max-w-3xl">
          <div className="mb-8">
            <a href="/dashboard" className="text-sm text-brand-600 hover:text-brand-700">← Back to dashboard</a>
          </div>
          <h1 className="text-3xl font-bold">Appointment Prep</h1>
          <p className="mt-2 text-neutral-600">Appointment ID: {id}</p>
          <p className="mt-6 text-neutral-500">Prep checklist and questions coming soon.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
