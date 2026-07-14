// Seed script for Herwell providers — uses Neon HTTP API directly
// Run with: bun run seed-providers.ts

const DB_URL = "postgresql://neondb_owner:npg_nDw4AIbXc7Pu@ep-still-mouse-atm2ikuz-pooler.c-9.us-east-1.aws.neon.tech/neondb?sslmode=require";

async function query(sql: string) {
  const res = await fetch("https://ep-still-mouse-atm2ikuz-pooler.c-9.us-east-1.aws.neon.tech/sql", {
    method: "POST",
    headers: { "Content-Type": "application/json", "neon-connection-string": DB_URL },
    body: JSON.stringify({ query: sql }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || res.statusText);
  return data;
}

// Helper: escape single quotes for SQL
function esc(s: string): string {
  return s.replace(/'/g, "''");
}

// Helper: format a text array for PostgreSQL
function pgArray(arr: string[]): string {
  return "ARRAY[" + arr.map((s) => "'" + esc(s) + "'").join(", ") + "]";
}

async function main() {
  console.log("🌱 Expanding provider database...\n");

  // Step 1: Add missing columns
  const alterStatements = [
    `ALTER TABLE providers ADD COLUMN IF NOT EXISTS telehealth_available BOOLEAN DEFAULT false`,
    `ALTER TABLE providers ADD COLUMN IF NOT EXISTS insurance TEXT[] DEFAULT '{}'`,
  ];
  for (const stmt of alterStatements) {
    try {
      await query(stmt);
      console.log("✓", stmt.split("ADD COLUMN")[1]?.trim().slice(0, 50));
    } catch (e: any) {
      console.log("→", e.message?.slice(0, 80));
    }
  }

  // Step 2: Define provider data
  // Each provider: [name, specialty, sub_specialties[], city, state, zip, lat, lng, phone, accepting_patients, trained_in_postpartum, trained_in_menopause, accepts_medicaid, telehealth_available, insurance[], languages[], rating, review_count]
  const providers: Array<{
    name: string;
    specialty: string;
    sub_specialties: string[];
    city: string;
    state: string;
    zip: string;
    lat: number;
    lng: number;
    phone: string;
    accepting: boolean;
    trainedPP: boolean;
    trainedMeno: boolean;
    acceptsMedicaid: boolean;
    telehealth: boolean;
    insurance: string[];
    languages: string[];
    rating: number;
    reviews: number;
  }> = [
    // === California (4) ===
    { name: "Dr. Ayana Williams", specialty: "OB/GYN", sub_specialties: ["Postpartum Care", "High-Risk Pregnancy", "Lactation Support"], city: "Los Angeles", state: "CA", zip: "90095", lat: 34.065, lng: -118.445, phone: "(323) 555-0101", accepting: true, trainedPP: true, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "Medicaid", "Kaiser"], languages: ["English", "Spanish"], rating: 4.7, reviews: 198 },
    { name: "Dr. Jasmine Patel", specialty: "OB/GYN", sub_specialties: ["High-Risk Pregnancy", "Postpartum Care", "Menopause", "Fertility"], city: "Los Angeles", state: "CA", zip: "90021", lat: 34.035, lng: -118.241, phone: "(213) 555-0102", accepting: true, trainedPP: true, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "Kaiser"], languages: ["English", "Hindi", "Gujarati"], rating: 4.7, reviews: 145 },
    { name: "Dr. Keiko Tanaka", specialty: "Endocrinology", sub_specialties: ["Menopause", "Thyroid Disorders", "Hormone Therapy", "Bone Density"], city: "San Francisco", state: "CA", zip: "94143", lat: 37.763, lng: -122.457, phone: "(415) 555-0103", accepting: true, trainedPP: false, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "Medicaid"], languages: ["English", "Japanese"], rating: 4.8, reviews: 234 },
    { name: "Dr. Sandra Kim", specialty: "Psychiatry", sub_specialties: ["Perinatal Psychiatry", "Postpartum Depression", "Anxiety", "PMADs"], city: "San Francisco", state: "CA", zip: "94115", lat: 37.790, lng: -122.434, phone: "(415) 555-0104", accepting: true, trainedPP: true, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "Medicaid"], languages: ["English", "Korean"], rating: 4.6, reviews: 103 },

    // === New York (5) ===
    { name: "Dr. Simone Carter", specialty: "Family Medicine", sub_specialties: ["Women's Health", "Postpartum Care", "Lactation Support", "Adolescent Health"], city: "Brooklyn", state: "NY", zip: "11203", lat: 40.678, lng: -73.944, phone: "(718) 555-0201", accepting: true, trainedPP: true, trainedMeno: false, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "Healthfirst"], languages: ["English"], rating: 4.8, reviews: 178 },
    { name: "Dr. Amara Okafor", specialty: "OB/GYN", sub_specialties: ["Menopause Care", "Hormone Therapy", "Bone Health", "Cardiovascular Health"], city: "New York", state: "NY", zip: "10075", lat: 40.773, lng: -73.963, phone: "(212) 555-0202", accepting: true, trainedPP: true, trainedMeno: true, acceptsMedicaid: false, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare"], languages: ["English", "French", "Yoruba"], rating: 4.9, reviews: 312 },
    { name: "Dr. James Wilson", specialty: "OB/GYN", sub_specialties: ["Menopause Management", "Minimally Invasive Surgery", "Pelvic Health"], city: "Brooklyn", state: "NY", zip: "11203", lat: 40.678, lng: -73.944, phone: "(718) 555-0203", accepting: true, trainedPP: true, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "Empire"], languages: ["English"], rating: 4.7, reviews: 156 },
    { name: "Dr. Fatima Al-Rashid", specialty: "Family Medicine", sub_specialties: ["Women's Health", "Postpartum Care", "Lactation Support"], city: "New York", state: "NY", zip: "10019", lat: 40.766, lng: -73.980, phone: "(212) 555-0204", accepting: true, trainedPP: true, trainedMeno: false, acceptsMedicaid: true, telehealth: true, insurance: ["Blue Cross", "Cigna", "United", "Medicaid", "Healthfirst"], languages: ["English", "Arabic", "French"], rating: 4.6, reviews: 94 },
    { name: "Dr. Michael Torres", specialty: "Endocrinology", sub_specialties: ["Menopause", "Thyroid", "Diabetes", "Metabolic Health"], city: "New York", state: "NY", zip: "10016", lat: 40.742, lng: -73.974, phone: "(212) 555-0205", accepting: true, trainedPP: false, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Cigna", "United", "Medicare", "Medicaid", "EmblemHealth"], languages: ["English", "Spanish"], rating: 4.4, reviews: 67 },

    // === Texas (4) ===
    { name: "Dr. Maya Johnson", specialty: "OB/GYN", sub_specialties: ["Postpartum Care", "Lactation Support", "Adolescent Gynecology", "Contraception"], city: "Houston", state: "TX", zip: "77030", lat: 29.711, lng: -95.400, phone: "(713) 555-0301", accepting: true, trainedPP: true, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "Medicaid", "Humana"], languages: ["English", "Spanish"], rating: 4.7, reviews: 134 },
    { name: "Dr. Tanya Washington", specialty: "OB/GYN", sub_specialties: ["Menopause Management", "Hormone Therapy", "Pelvic Health", "Minimally Invasive Surgery"], city: "Dallas", state: "TX", zip: "75235", lat: 32.810, lng: -96.838, phone: "(214) 555-0302", accepting: true, trainedPP: true, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "Medicaid"], languages: ["English"], rating: 4.8, reviews: 167 },
    { name: "Dr. Rebecca Foster", specialty: "Psychiatry", sub_specialties: ["Perinatal Mental Health", "Mood Disorders", "Anxiety", "Trauma"], city: "Austin", state: "TX", zip: "78701", lat: 30.267, lng: -97.743, phone: "(512) 555-0303", accepting: true, trainedPP: true, trainedMeno: false, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "Medicaid"], languages: ["English"], rating: 4.5, reviews: 81 },
    { name: "Dr. Isabel Garcia", specialty: "Family Medicine", sub_specialties: ["Women's Health", "Postpartum Care", "Menopause", "Preventive Care"], city: "San Antonio", state: "TX", zip: "78229", lat: 29.500, lng: -98.580, phone: "(210) 555-0304", accepting: true, trainedPP: true, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Blue Cross", "Cigna", "United", "Medicare", "Medicaid", "Humana"], languages: ["English", "Spanish"], rating: 4.6, reviews: 98 },

    // === Georgia (4) ===
    { name: "Dr. Sarah Mitchell", specialty: "OB/GYN", sub_specialties: ["Postpartum Care", "High-Risk Pregnancy", "Lactation Support"], city: "Atlanta", state: "GA", zip: "30303", lat: 33.749, lng: -84.388, phone: "(404) 555-0401", accepting: true, trainedPP: true, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "Medicaid"], languages: ["English", "Spanish"], rating: 4.8, reviews: 127 },
    { name: "Dr. Keisha Williams", specialty: "OB/GYN", sub_specialties: ["Postpartum Depression", "Lactation Support", "Adolescent Gynecology"], city: "Atlanta", state: "GA", zip: "30312", lat: 33.746, lng: -84.375, phone: "(404) 555-0402", accepting: true, trainedPP: true, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Blue Cross", "Cigna", "United", "Medicaid", "Kaiser"], languages: ["English"], rating: 4.7, reviews: 156 },
    { name: "Dr. Maria Rodriguez", specialty: "Endocrinology", sub_specialties: ["Menopause", "Thyroid Disorders", "Hormone Therapy", "Bone Health"], city: "Decatur", state: "GA", zip: "30030", lat: 33.774, lng: -84.296, phone: "(404) 555-0403", accepting: true, trainedPP: false, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "Medicaid", "Humana"], languages: ["English", "Spanish", "Portuguese"], rating: 4.9, reviews: 203 },
    { name: "Dr. James Okonkwo", specialty: "Psychiatry", sub_specialties: ["Perinatal Psychiatry", "Postpartum Depression", "Anxiety", "Mood Disorders"], city: "Atlanta", state: "GA", zip: "30308", lat: 33.772, lng: -84.381, phone: "(404) 555-0404", accepting: true, trainedPP: true, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "Medicaid"], languages: ["English", "Igbo"], rating: 4.5, reviews: 78 },

    // === Illinois (4) ===
    { name: "Dr. Patricia Lee", specialty: "Psychiatry", sub_specialties: ["Perinatal Mental Health", "Postpartum Depression", "Anxiety", "Trauma-Informed Care"], city: "Chicago", state: "IL", zip: "60612", lat: 41.878, lng: -87.629, phone: "(312) 555-0501", accepting: true, trainedPP: true, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "Medicaid", "Humana"], languages: ["English", "Korean"], rating: 4.5, reviews: 67 },
    { name: "Dr. Nia Johnson", specialty: "OB/GYN", sub_specialties: ["Postpartum Care", "High-Risk Pregnancy", "Fibroids", "Endometriosis"], city: "Chicago", state: "IL", zip: "60611", lat: 41.895, lng: -87.625, phone: "(312) 555-0502", accepting: true, trainedPP: true, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "Medicaid"], languages: ["English"], rating: 4.9, reviews: 245 },
    { name: "Dr. Karen Mitchell", specialty: "Endocrinology", sub_specialties: ["Menopause", "Thyroid Disorders", "PCOS", "Metabolic Syndrome"], city: "Chicago", state: "IL", zip: "60608", lat: 41.862, lng: -87.666, phone: "(312) 555-0503", accepting: true, trainedPP: false, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "Humana"], languages: ["English", "Spanish"], rating: 4.6, reviews: 112 },
    { name: "Dr. Rachel Green", specialty: "Family Medicine", sub_specialties: ["Women's Health", "Preventive Care", "Immunizations"], city: "Oak Park", state: "IL", zip: "60301", lat: 41.885, lng: -87.784, phone: "(708) 555-0504", accepting: false, trainedPP: true, trainedMeno: false, acceptsMedicaid: true, telehealth: true, insurance: ["Blue Cross", "United", "Medicaid"], languages: ["English"], rating: 4.3, reviews: 45 },

    // === Michigan (3) ===
    { name: "Dr. Ngozi Adebayo", specialty: "OB/GYN", sub_specialties: ["Postpartum Care", "Menopause", "High-Risk Pregnancy", "Cultural Competency"], city: "Detroit", state: "MI", zip: "48201", lat: 42.337, lng: -83.045, phone: "(313) 555-0601", accepting: true, trainedPP: true, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "Medicaid", "Priority Health"], languages: ["English", "Yoruba"], rating: 4.6, reviews: 88 },
    { name: "Dr. Renee Thompson", specialty: "Maternal-Fetal Medicine", sub_specialties: ["High-Risk Pregnancy", "Maternal-Fetal Medicine", "Prenatal Care"], city: "Detroit", state: "MI", zip: "48201", lat: 42.331, lng: -83.045, phone: "(313) 555-0602", accepting: false, trainedPP: true, trainedMeno: false, acceptsMedicaid: true, telehealth: false, insurance: ["Blue Cross", "United", "Medicare", "Medicaid", "Priority Health"], languages: ["English"], rating: 4.4, reviews: 56 },
    { name: "Dr. Christine Park", specialty: "Endocrinology", sub_specialties: ["Menopause", "Thyroid", "Diabetes", "Weight Management"], city: "Detroit", state: "MI", zip: "48201", lat: 42.339, lng: -83.043, phone: "(313) 555-0603", accepting: true, trainedPP: false, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "Medicaid"], languages: ["English", "Korean"], rating: 4.5, reviews: 72 },

    // === DC (2) ===
    { name: "Dr. April Mitchell", specialty: "OB/GYN", sub_specialties: ["Postpartum Care", "Menopause", "Health Equity", "Community Health"], city: "Washington", state: "DC", zip: "20037", lat: 38.902, lng: -77.050, phone: "(202) 555-0701", accepting: true, trainedPP: true, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "Medicaid", "CareFirst"], languages: ["English"], rating: 4.8, reviews: 201 },
    { name: "Dr. Caroline Mwangi", specialty: "Psychiatry", sub_specialties: ["Perinatal Psychiatry", "Postpartum Depression", "Cultural Trauma", "Anxiety"], city: "Washington", state: "DC", zip: "20007", lat: 38.916, lng: -77.070, phone: "(202) 555-0702", accepting: true, trainedPP: true, trainedMeno: false, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "CareFirst"], languages: ["English", "Swahili", "French"], rating: 4.6, reviews: 76 },

    // === Florida (3) ===
    { name: "Dr. Nicole Davis", specialty: "OB/GYN", sub_specialties: ["Postpartum Care", "Menopause", "High-Risk Pregnancy", "Adolescent Care"], city: "Miami", state: "FL", zip: "33136", lat: 25.792, lng: -80.212, phone: "(305) 555-0801", accepting: true, trainedPP: true, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "Medicaid", "Humana"], languages: ["English", "Spanish"], rating: 4.6, reviews: 112 },
    { name: "Dr. Priya Singh", specialty: "OB/GYN", sub_specialties: ["Menopause", "Hormone Therapy", "Bone Health", "Cardiovascular Health in Women"], city: "Tampa", state: "FL", zip: "33612", lat: 28.060, lng: -82.409, phone: "(813) 555-0802", accepting: true, trainedPP: false, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare"], languages: ["English", "Hindi", "Tamil"], rating: 4.7, reviews: 91 },
    { name: "Dr. Rachelle Thompson", specialty: "Family Medicine", sub_specialties: ["Women's Health", "Postpartum Care", "Lactation Support", "Geriatric Women's Health"], city: "Orlando", state: "FL", zip: "32803", lat: 28.556, lng: -81.369, phone: "(407) 555-0803", accepting: true, trainedPP: true, trainedMeno: false, acceptsMedicaid: true, telehealth: true, insurance: ["Blue Cross", "Cigna", "United", "Medicare", "Medicaid"], languages: ["English"], rating: 4.3, reviews: 45 },

    // === Pennsylvania (3) ===
    { name: "Dr. Deborah Adams", specialty: "OB/GYN", sub_specialties: ["Postpartum Care", "Lactation Support", "Contraceptive Counseling", "Adolescent Gynecology"], city: "Philadelphia", state: "PA", zip: "19104", lat: 39.951, lng: -75.193, phone: "(215) 555-0901", accepting: true, trainedPP: true, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "Medicaid", "Independence"], languages: ["English"], rating: 4.5, reviews: 89 },
    { name: "Dr. Jasmine Taylor", specialty: "OB/GYN", sub_specialties: ["Menopause Management", "Minimally Invasive Surgery", "Pelvic Floor Health", "Sexual Health"], city: "Philadelphia", state: "PA", zip: "19141", lat: 40.042, lng: -75.148, phone: "(215) 555-0902", accepting: true, trainedPP: true, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "Medicaid", "Independence"], languages: ["English"], rating: 4.7, reviews: 134 },
    { name: "Dr. Francesca Russo", specialty: "Endocrinology", sub_specialties: ["Menopause", "Thyroid Disorders", "PCOS", "Hormone Therapy"], city: "Pittsburgh", state: "PA", zip: "15212", lat: 40.455, lng: -79.974, phone: "(412) 555-0903", accepting: true, trainedPP: false, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "UPMC"], languages: ["English", "Italian"], rating: 4.6, reviews: 88 },

    // === Washington (2) ===
    { name: "Dr. Monique Williams", specialty: "OB/GYN", sub_specialties: ["Postpartum Care", "Menopause Management", "Minimally Invasive Surgery"], city: "Seattle", state: "WA", zip: "98195", lat: 47.655, lng: -122.308, phone: "(206) 555-1001", accepting: true, trainedPP: true, trainedMeno: true, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "Medicaid", "Kaiser", "Premera"], languages: ["English", "Spanish"], rating: 4.7, reviews: 198 },
    { name: "Dr. Lisa Chen", specialty: "Family Medicine", sub_specialties: ["Women's Health", "Preventive Care", "Adolescent Health", "Lactation Support"], city: "Seattle", state: "WA", zip: "98101", lat: 47.611, lng: -122.333, phone: "(206) 555-1002", accepting: true, trainedPP: true, trainedMeno: false, acceptsMedicaid: true, telehealth: true, insurance: ["Aetna", "Blue Cross", "Cigna", "United", "Medicare", "Kaiser"], languages: ["English", "Mandarin", "Cantonese"], rating: 4.6, reviews: 89 },
  ];

  console.log(`\n📋 Seeding ${providers.length} providers...\n`);

  // Step 3: Insert providers
  let inserted = 0;
  let skipped = 0;
  for (const p of providers) {
    const sql = `INSERT INTO providers (name, specialty, sub_specialties, city, state, zip_code, lat, lng, phone, accepting_patients, trained_in_postpartum, trained_in_menopause, accepts_medicaid, telehealth_available, insurance, languages, rating, review_count)
VALUES ('${esc(p.name)}', '${esc(p.specialty)}', ${pgArray(p.sub_specialties)}, '${esc(p.city)}', '${p.state}', '${p.zip}', ${p.lat}, ${p.lng}, '${esc(p.phone)}', ${p.accepting}, ${p.trainedPP}, ${p.trainedMeno}, ${p.acceptsMedicaid}, ${p.telehealth}, ${pgArray(p.insurance)}, ${pgArray(p.languages)}, ${p.rating}, ${p.reviews})
ON CONFLICT DO NOTHING`;

    try {
      const result = await query(sql);
      if (result && result.length > 0 && result[0]?.id) {
        inserted++;
      } else {
        skipped++;
      }
    } catch (e: any) {
      skipped++;
      console.log("✗", p.name, "-", e.message?.slice(0, 80));
    }
  }

  console.log(`✅ ${inserted} providers inserted, ${skipped} skipped (already exist).`);

  // Step 4: Seed subscription plans
  console.log("\n💰 Seeding subscription plans...");
  const plans = [
    { name: "Herwell Free", tier: "free", interval: null, amount: 0, features: ["Basic specialist matching", "Access to health resources", "Anonymous survey participation"] },
    { name: "Herwell Plus Monthly", tier: "premium", interval: "month", amount: 1500, features: ["Unlimited specialist matching", "Plain-language visit summaries", "Medication tracking & adherence", "Check-up reminders", "Personalized care plans", "Download & share summaries (PDF)", "Priority support"] },
    { name: "Herwell Plus Annual", tier: "premium", interval: "year", amount: 15000, features: ["All Plus Monthly features", "2 months free", "Annual billing discount"] },
  ];

  for (const plan of plans) {
    const featuresJson = JSON.stringify(plan.features).replace(/'/g, "''");
    const intervalStr = plan.interval ? `'${plan.interval}'` : "NULL";
    const sql = `INSERT INTO subscription_plans (name, tier, interval, amount_cents, features) VALUES ('${esc(plan.name)}', '${plan.tier}', ${intervalStr}, ${plan.amount}, '${featuresJson}') ON CONFLICT DO NOTHING`;
    try {
      await query(sql);
      console.log(`✓ ${plan.name}`);
    } catch (e: any) {
      console.log(`→ ${plan.name}: ${e.message?.slice(0, 60)}`);
    }
  }

  console.log("\n✅ Database seeding complete!");
}

main().catch(console.error);