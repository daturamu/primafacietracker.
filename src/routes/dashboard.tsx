import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Button } from "~/components/Button";
import { Card } from "~/components/Card";

export const Route = createFileRoute("/dashboard")({
  component: Dashboard,
});

// ── Mock data ────────────────────────────────────────────────────────────────

const MOCK_MEDS = [
  {
    id: 1,
    name: "Estradiol Patch",
    dosage: "0.05mg",
    schedule: "Mon/Thu",
    due: "Today (Thu)",
    taken: false,
    status: "due" as const,
  },
  {
    id: 2,
    name: "Progesterone",
    dosage: "100mg",
    schedule: "Daily at bedtime",
    due: "Tonight",
    taken: false,
    status: "upcoming" as const,
  },
  {
    id: 3,
    name: "Vitamin D",
    dosage: "2000 IU",
    schedule: "Daily with food",
    due: "Today ✓",
    taken: true,
    status: "taken" as const,
  },
];

const MOCK_CHECKUPS = [
  {
    id: 1,
    date: "Jun 19",
    title: "Follow-up with Dr. Okonkwo",
    location: "123 Health St, Suite 200",
  },
  {
    id: 2,
    date: "Jul 10",
    title: "Blood work (Thyroid panel)",
    location: "Any Lab Test Now, 456 Main St",
  },
  {
    id: 3,
    date: "Sep 15",
    title: "Mammogram (scheduled)",
    location: "Women's Imaging Center, 789 Oak Ave",
  },
];

const WEEKLY_DATA = [
  { day: "Mon", pct: 100 },
  { day: "Tue", pct: 80 },
  { day: "Wed", pct: 80 },
  { day: "Thu", pct: 60 },
  { day: "Fri", pct: 60 },
  { day: "Sat", pct: 40 },
  { day: "Sun", pct: 40 },
];

// ── Dashboard Component ─────────────────────────────────────────────────────

function Dashboard() {
  const [meds, setMeds] = useState(MOCK_MEDS);
  const [fabOpen, setFabOpen] = useState(false);

  const takenCount = meds.filter((m) => m.taken).length;
  const totalCount = meds.length;
  const hasRefill = true;

  const handleMarkTaken = (id: number) => {
    setMeds((prev) =>
      prev.map((m) => (m.id === id ? { ...m, taken: true, status: "taken" as const } : m)),
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      {/* ── Greeting ─────────────────────────────────────────────────── */}
      <h1 className="text-2xl font-bold text-brand-800">
        Good morning! ☀️
      </h1>
      <p className="mt-1 text-neutral-500">Here's your health overview.</p>

      {/* ── Today's Overview ─────────────────────────────────────────── */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-neutral-400 uppercase tracking-wider">
                Meds
              </p>
              <p className="mt-1 text-2xl font-bold text-brand-700">
                {takenCount} of {totalCount}
              </p>
              <p className="text-xs text-neutral-400">taken today</p>
            </div>
            <span className="text-3xl">💊</span>
          </div>
          <Button
            variant="primary"
            size="sm"
            className="mt-4 w-full"
            onClick={() => {
              const nextDue = meds.find((m) => !m.taken);
              if (nextDue) handleMarkTaken(nextDue.id);
            }}
          >
            Log Now
          </Button>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-neutral-400 uppercase tracking-wider">
                Next Appt
              </p>
              <p className="mt-1 text-2xl font-bold text-brand-700">
                Tomorrow
              </p>
              <p className="text-xs text-neutral-400">10:00 AM</p>
            </div>
            <span className="text-3xl">📅</span>
          </div>
          <Link to="/appointments/1/prep">
            <Button variant="secondary" size="sm" className="mt-4 w-full">
              Prepare
            </Button>
          </Link>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-neutral-400 uppercase tracking-wider">
                Streak
              </p>
              <p className="mt-1 text-2xl font-bold text-accent-500">7 days</p>
              <p className="text-xs text-neutral-400">⭐ Keep it up!</p>
            </div>
            <span className="text-3xl">🔥</span>
          </div>
          <div className="mt-4 h-2 w-full rounded-full bg-neutral-200 overflow-hidden">
            <div className="h-full w-[70%] rounded-full bg-accent-500" />
          </div>
        </Card>
      </div>

      {/* ── Medication List ──────────────────────────────────────────── */}
      <section className="mt-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-brand-800">My Medications</h2>
          <Button variant="ghost" size="sm">+ Add</Button>
        </div>

        <div className="space-y-3">
          {meds.map((med) => (
            <Card key={med.id}>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">💊</span>
                  <div>
                    <p className="font-semibold text-brand-800">{med.name}</p>
                    <p className="text-sm text-neutral-500">
                      {med.dosage} · {med.schedule}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`text-sm font-medium ${
                      med.status === "taken"
                        ? "text-wellness-green"
                        : med.status === "due"
                          ? "text-accent-500"
                          : "text-neutral-400"
                    }`}
                  >
                    {med.due}
                  </span>

                  {med.status === "taken" ? (
                    <span className="text-wellness-green text-sm">✓ Taken</span>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleMarkTaken(med.id)}
                    >
                      {med.schedule.includes("bedtime")
                        ? "Log Tonight"
                        : "Mark Taken"}
                    </Button>
                  )}

                  {med.status === "due" && (
                    <Button variant="ghost" size="sm">
                      Snooze
                    </Button>
                  )}
                  <Button variant="ghost" size="sm">
                    Edit
                  </Button>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-3 h-1.5 w-full rounded-full bg-neutral-200 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    med.status === "taken"
                      ? "bg-wellness-green w-full"
                      : med.status === "due"
                        ? "bg-accent-500 w-1/2"
                        : "bg-neutral-300 w-0"
                  }`}
                />
              </div>
            </Card>
          ))}
        </div>

        {hasRefill && (
          <div className="mt-3 rounded-lg border border-accent-100 bg-accent-50 p-3 text-sm text-accent-600">
            ⚠️ 1 medication needs refill
          </div>
        )}
      </section>

      {/* ── Weekly Adherence ─────────────────────────────────────────── */}
      <section className="mt-10">
        <h2 className="text-lg font-bold text-brand-800 mb-4">
          This Week's Adherence
        </h2>
        <Card>
          <div className="flex items-end justify-between gap-2" style={{ height: 120 }}>
            {WEEKLY_DATA.map((d) => (
              <div key={d.day} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className="w-full max-w-[32px] rounded-t bg-brand-400 transition-all"
                  style={{ height: `${d.pct}%` }}
                />
                <span className="text-xs text-neutral-400">{d.day}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-center text-sm text-neutral-500">
            85% adherence this week ↑ 5% from last week
          </p>
        </Card>
      </section>

      {/* ── Upcoming Check-ups ───────────────────────────────────────── */}
      <section className="mt-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-brand-800">
            Upcoming Check-ups & Tests
          </h2>
          <Button variant="ghost" size="sm">+ Add</Button>
        </div>

        <div className="space-y-3">
          {MOCK_CHECKUPS.map((ck) => (
            <Card key={ck.id}>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">📅</span>
                  <div>
                    <p className="font-semibold text-brand-800">{ck.title}</p>
                    <p className="text-sm text-neutral-500">
                      {ck.date} · {ck.location}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link to={`/appointments/${ck.id}/prep`}>
                    <Button variant="secondary" size="sm">
                      Prepare
                    </Button>
                  </Link>
                  <Button variant="ghost" size="sm">
                    Directions
                  </Button>
                  <Button variant="ghost" size="sm">
                    Reschedule
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-3 rounded-lg border border-wellness-rose/20 bg-rose-50 p-3 text-sm text-wellness-rose">
          📋 Overdue: Pap smear (scheduled for May 2026){" "}
          <button className="ml-2 font-medium underline">Schedule Now →</button>
        </div>
      </section>

      {/* ── FAB ──────────────────────────────────────────────────────── */}
      <div className="fixed bottom-6 right-6 z-30 flex flex-col items-end gap-3">
        {fabOpen && (
          <div className="flex flex-col gap-2 rounded-xl bg-white p-3 shadow-lg border border-neutral-200">
            <Button variant="ghost" size="sm" onClick={() => setFabOpen(false)}>
              💊 Log Med
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setFabOpen(false)}>
              📋 Log Symptom
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setFabOpen(false)}>
              📅 Add Check-up
            </Button>
          </div>
        )}
        <button
          onClick={() => setFabOpen(!fabOpen)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-500 text-2xl text-white shadow-lg hover:bg-brand-600 transition-transform"
          aria-label="Quick actions"
        >
          {fabOpen ? "✕" : "➕"}
        </button>
      </div>
    </div>
  );
}