import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Button } from "~/components/Button";
import { Card } from "~/components/Card";
import { AnimateOnScroll } from "~/components/AnimateOnScroll";

export const Route = createFileRoute("/specialists")({
  component: Specialists,
});

const MOCK_SPECIALISTS = [
  {
    id: 1, name: "Dr. Amara Okonkwo", credentials: "MD", specialty: "OB/GYN",
    trainedIn: "Menopause", rating: 4.2, reviews: 24, initials: "AO",
    distance: 2.3, address: "123 Health St, Suite 200", virtual: true, inPerson: true,
    bio: "Board-certified OB/GYN with specialized training in menopause management. Certified NAMS menopause practitioner with 15+ years of experience.",
    tags: ["Menopause", "Hormone Therapy", "Bone Health"], insurance: ["Aetna", "Blue Cross", "Cigna"],
    availability: "Mon-Fri 9-5, Sat 10-2",
  },
  {
    id: 2, name: "Dr. Simone Carter", credentials: "DO", specialty: "OB/GYN",
    trainedIn: "Postpartum", rating: 5.0, reviews: 42, initials: "SC",
    distance: 5.1, address: "456 Wellness Ave", virtual: true, inPerson: false,
    bio: "Specializing in postpartum care with a focus on mental health and wellness.",
    tags: ["Postpartum", "PPD", "Lactation"], insurance: ["Aetna", "Cigna", "Medicare"],
    availability: "Mon-Thu 8-6, Fri 8-3",
  },
  {
    id: 3, name: "Dr. Patricia Lee", credentials: "CNM", specialty: "Midwife",
    trainedIn: "Postpartum", rating: 4.3, reviews: 18, initials: "PL",
    distance: 3.8, address: "789 Birth Center Blvd", virtual: false, inPerson: true,
    bio: "Certified Nurse Midwife with expertise in postpartum care, lactation consulting.",
    tags: ["Postpartum", "Lactation", "Newborn Care"], insurance: ["Blue Cross", "United", "Medicaid"],
    availability: "Mon-Fri 9-5",
  },
  {
    id: 4, name: "Dr. Maya Johnson", credentials: "MD", specialty: "Family Medicine",
    trainedIn: "Both", rating: 4.7, reviews: 31, initials: "MJ",
    distance: 1.5, address: "234 Oak Street", virtual: true, inPerson: true,
    bio: "Family medicine physician with additional training in both postpartum and menopause care.",
    tags: ["Menopause", "Postpartum", "Wellness"], insurance: ["Aetna", "Blue Cross", "Cigna", "United"],
    availability: "Mon-Fri 8-7, Sat 9-1",
  },
  {
    id: 5, name: "Dr. Keisha Williams", credentials: "MD", specialty: "OB/GYN",
    trainedIn: "Menopause", rating: 4.5, reviews: 27, initials: "KW",
    distance: 4.2, address: "567 Women's Health Pkwy", virtual: true, inPerson: true,
    bio: "Menopause specialist with advanced training in hormone therapy and bone health.",
    tags: ["Menopause", "Hormone Therapy", "Bone Health"], insurance: ["Aetna", "Cigna", "United"],
    availability: "Tue-Sat 9-5",
  },
  {
    id: 6, name: "Dr. Rachel Ngozi", credentials: "MD", specialty: "Psychiatry",
    trainedIn: "Postpartum", rating: 4.8, reviews: 36, initials: "RN",
    distance: 6.0, address: "890 Mental Health Way", virtual: true, inPerson: true,
    bio: "Perinatal psychiatrist specializing in postpartum depression and anxiety disorders.",
    tags: ["PPD", "Postpartum Anxiety", "Therapy"], insurance: ["Blue Cross", "Cigna", "United"],
    availability: "Mon-Thu 9-6, Fri 9-3",
  },
];

function Specialists() {
  const [zipCode, setZipCode] = useState("");
  const [careType, setCareType] = useState("All");
  const [searched, setSearched] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<number | null>(null);

  const results = searched ? MOCK_SPECIALISTS : [];
  const selected = selectedDoc ? MOCK_SPECIALISTS.find((d) => d.id === selectedDoc) : null;

  const renderStars = (rating: number) => {
    const full = Math.floor(rating);
    const half = rating % 1 >= 0.5;
    return "★".repeat(full) + (half ? "½" : "") + "☆".repeat(5 - full - (half ? 1 : 0));
  };

  return (
    <div>
      {/* Sticky Filter Bar */}
      <div className="sticky top-16 z-40 border-b border-neutral-100 bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-6 py-6">
          <h1 className="text-2xl font-extrabold text-brand-900">Find a specialist</h1>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <div className="min-w-[140px] flex-1 sm:flex-initial">
              <label className="block text-xs font-semibold text-neutral-500 mb-1.5 uppercase tracking-wider">ZIP Code</label>
              <input type="text" placeholder="90210" value={zipCode} onChange={(e) => setZipCode(e.target.value)}
                className="w-full rounded-xl border-2 border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-brand-400 hover:border-neutral-300 transition-all" />
            </div>
            <div className="min-w-[140px] flex-1 sm:flex-initial">
              <label className="block text-xs font-semibold text-neutral-500 mb-1.5 uppercase tracking-wider">Care Type</label>
              <select value={careType} onChange={(e) => setCareType(e.target.value)}
                className="w-full rounded-xl border-2 border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-brand-400">
                <option>All</option><option>Postpartum</option><option>Menopause</option><option>Both</option>
              </select>
            </div>
            <Button variant="primary" onClick={() => setSearched(true)}>Search</Button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-10">
        {/* Empty */}
        {!searched && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <span className="text-6xl">🔍</span>
            <h2 className="mt-6 text-2xl font-bold text-brand-800">Find your specialist</h2>
            <p className="mt-3 max-w-md text-neutral-500 text-lg">Enter your ZIP code above to find postpartum- and menopause-trained providers near you.</p>
          </div>
        )}

        {/* No results */}
        {searched && results.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <span className="text-6xl">🔍</span>
            <h2 className="mt-6 text-2xl font-bold text-brand-800">No specialists found</h2>
            <p className="mt-3 max-w-md text-neutral-500 text-lg">Try expanding your search radius or selecting Virtual appointments.</p>
            <div className="mt-8 flex gap-3">
              <Button variant="secondary" onClick={() => { setCareType("All"); setSearched(true); }}>Try Virtual</Button>
              <Link to="/resources"><Button variant="ghost">Browse Resources</Button></Link>
            </div>
          </div>
        )}

        {/* Results */}
        {searched && results.length > 0 && (
          <>
            <p className="mb-8 text-sm text-neutral-400">Showing {results.length} specialists</p>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((doc, i) => (
                <AnimateOnScroll key={doc.id} delay={i * 80}>
                  <Card hover className="flex flex-col p-6">
                    <div className="flex items-start gap-4">
                      <div className="flex h-18 w-18 flex-shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-xl font-bold text-brand-600 shadow-sm">
                        {doc.initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-xl font-bold text-brand-800">{doc.name}</h3>
                        <p className="text-sm text-neutral-500 mt-0.5">{doc.specialty}</p>
                        <p className="mt-1.5 text-accent-500 font-medium text-sm">
                          {renderStars(doc.rating)} <span className="text-neutral-400 font-normal">({doc.reviews})</span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <span className="badge-brand">{doc.trainedIn}</span>
                      {doc.tags.slice(0, 2).map((tag) => (
                        <span key={tag} className="badge bg-neutral-100 text-neutral-600">{tag}</span>
                      ))}
                    </div>

                    <div className="mt-4 space-y-1.5 text-sm text-neutral-400">
                      <p>📍 {doc.distance} mi — {doc.inPerson && doc.virtual ? "In-person + Virtual" : doc.virtual ? "Virtual" : "In-person"}</p>
                    </div>

                    <div className="mt-auto flex gap-3 pt-5">
                      <Button variant="ghost" size="sm" className="flex-1" onClick={() => setSelectedDoc(doc.id)}>View Profile</Button>
                      <Link to={`/appointments/${doc.id}/prep`} className="flex-1">
                        <Button variant="primary" size="sm" className="w-full">Book →</Button>
                      </Link>
                    </div>
                  </Card>
                </AnimateOnScroll>
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-14 flex items-center justify-center gap-2 text-sm">
              <Button variant="ghost" size="sm" disabled>← Prev</Button>
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-500 text-sm font-bold text-white shadow-md">1</span>
              <Button variant="ghost" size="sm">2</Button>
              <Button variant="ghost" size="sm">3</Button>
              <span className="text-neutral-400">...</span>
              <Button variant="ghost" size="sm">Next →</Button>
            </div>
          </>
        )}
      </div>

      {/* Profile Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/30 backdrop-blur-sm px-4 pt-12 pb-20"
          onClick={() => setSelectedDoc(null)}>
          <div className="w-full max-w-2xl rounded-3xl bg-white p-10 shadow-2xl border border-neutral-100"
            onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setSelectedDoc(null)} className="float-right text-neutral-400 hover:text-neutral-600 text-xl" aria-label="Close">✕</button>
            <div className="flex items-start gap-6">
              <div className="flex h-24 w-24 flex-shrink-0 items-center justify-center rounded-3xl bg-brand-100 text-3xl font-bold text-brand-600 shadow-sm">
                {selected.initials}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-2xl font-extrabold text-brand-800">{selected.name}</h2>
                <p className="text-neutral-500 mt-1">{selected.specialty} · {selected.trainedIn} Specialist</p>
                <p className="mt-2 text-accent-500 font-medium">{renderStars(selected.rating)} ({selected.reviews} reviews)</p>
                <p className="mt-2 text-sm text-neutral-400">📍 {selected.address} · {selected.distance} mi</p>
              </div>
            </div>
            <div className="mt-6">
              <h3 className="font-bold text-brand-800 text-lg">About</h3>
              <p className="mt-2 text-base leading-relaxed text-neutral-600">{selected.bio}</p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {selected.tags.map((tag) => (<span key={tag} className="badge-brand">{tag}</span>))}
            </div>
            <div className="mt-6">
              <h3 className="font-bold text-brand-800">Insurance</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {selected.insurance.map((ins) => (<span key={ins} className="badge bg-neutral-100 text-neutral-600">{ins}</span>))}
              </div>
            </div>
            <div className="mt-6">
              <h3 className="font-bold text-brand-800">Availability</h3>
              <p className="mt-1 text-neutral-600">{selected.availability}</p>
            </div>
            <div className="mt-8 flex gap-3">
              <Link to={`/appointments/${selected.id}/prep`} className="flex-1">
                <Button variant="primary" size="lg" className="w-full">Book Appointment →</Button>
              </Link>
              <Button variant="secondary" size="lg" onClick={() => setSelectedDoc(null)}>Close</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}