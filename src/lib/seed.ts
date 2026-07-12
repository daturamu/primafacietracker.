import { sql } from "~/db";

/**
 * Seed the database with initial provider and resource data.
 * Safe to call multiple times — uses INSERT ... ON CONFLICT DO NOTHING.
 */
export async function seedDatabase(): Promise<void> {
  const db = sql();
  console.log("[seed] Starting database seed...");

  // --- Providers ---
  try {
    await db.query(
      `INSERT INTO providers (name, specialty, city, state, lat, lng, phone, accepting_patients, trained_in_postpartum, trained_in_menopause, accepts_medicaid, languages, rating, review_count)
     VALUES
     ('Dr. Sarah Mitchell', 'OB/GYN', 'Atlanta', 'GA', 33.7490, -84.3880, '(404) 555-0101', true, true, true, true, ARRAY['English', 'Spanish'], 4.8, 127),
     ('Dr. Lisa Chen', 'Family Medicine', 'Atlanta', 'GA', 33.7800, -84.3920, '(404) 555-0102', true, true, false, true, ARRAY['English', 'Mandarin'], 4.6, 89),
     ('Dr. Maria Rodriguez', 'Endocrinology', 'Decatur', 'GA', 33.7740, -84.2960, '(404) 555-0103', true, false, true, true, ARRAY['English', 'Spanish'], 4.9, 203),
     ('Dr. James Wilson', 'OB/GYN', 'Brooklyn', 'NY', 40.6782, -73.9442, '(718) 555-0201', true, true, true, true, ARRAY['English'], 4.7, 156),
     ('Dr. Amara Okafor', 'OB/GYN', 'Manhattan', 'NY', 40.7580, -73.9855, '(212) 555-0202', true, true, true, false, ARRAY['English', 'French'], 4.9, 312),
     ('Dr. Patricia Lee', 'Psychiatry', 'Chicago', 'IL', 41.8781, -87.6298, '(312) 555-0301', true, true, true, true, ARRAY['English', 'Korean'], 4.5, 67),
     ('Dr. Rachel Green', 'Family Medicine', 'Oak Park', 'IL', 41.8850, -87.7845, '(708) 555-0302', false, true, false, true, ARRAY['English'], 4.3, 45),
     ('Dr. Monique Williams', 'OB/GYN', 'Los Angeles', 'CA', 34.0522, -118.2437, '(323) 555-0401', true, true, true, true, ARRAY['English', 'Spanish'], 4.7, 198),
     ('Dr. Keiko Tanaka', 'Endocrinology', 'San Francisco', 'CA', 37.7749, -122.4194, '(415) 555-0501', true, false, true, true, ARRAY['English', 'Japanese'], 4.8, 234),
     ('Dr. Ngozi Adebayo', 'OB/GYN', 'Detroit', 'MI', 42.3314, -83.0458, '(313) 555-0601', true, true, true, true, ARRAY['English'], 4.6, 88)
     ON CONFLICT DO NOTHING`,
    );
    console.log("[seed] Providers inserted.");
  } catch (err) {
    console.warn("[seed] Provider insert skipped:", err instanceof Error ? err.message : String(err));
  }

  // --- Resources ---
  try {
    await db.query(
      `INSERT INTO resources (condition, title, content, url, category, is_published)
     VALUES
     ('postpartum', 'Understanding Postpartum Depression', 'Postpartum depression (PPD) is a common condition affecting many new mothers. Learn to recognize the signs: persistent sadness, loss of interest in activities, changes in appetite, and difficulty bonding with baby. Early intervention leads to better outcomes.', '/resources/postpartum/depression', 'article', true),
     ('postpartum', 'Breastfeeding Support Guide', 'Expert tips for successful breastfeeding: proper latch technique, positioning, common challenges, and when to seek help from a lactation consultant.', '/resources/postpartum/breastfeeding', 'article', true),
     ('postpartum', 'Postpartum Support Hotlines', '24/7 crisis support: National Maternal Mental Health Hotline 1-833-943-5746. Postpartum Support International: 1-800-944-4773.', '/resources/postpartum/hotlines', 'hotline', true),
     ('postpartum', 'Your 12-Week Postpartum Checkup', 'What to expect at your comprehensive postpartum visit: depression screening, birth control counseling, thyroid check, and recovery assessment.', '/resources/postpartum/checkup', 'article', true),
     ('menopause', 'Managing Menopause Symptoms', 'Common symptoms: hot flashes, night sweats, mood changes, sleep disturbances, and vaginal dryness. Evidence-based management strategies including hormone therapy and lifestyle modifications.', '/resources/menopause/symptoms', 'article', true),
     ('menopause', 'Hormone Replacement Therapy Guide', 'Learn about different types of HRT: estrogen-only, combination therapy, bioidentical hormones. Benefits, risks, and how to discuss with your provider.', '/resources/menopause/hrt', 'article', true),
     ('menopause', 'Finding a Menopause-Trained Provider', 'Fewer than 20% of OB/GYNs are menopause-trained. Use Herwell to find specialists near you who have completed NAMS (North American Menopause Society) certification.', '/resources/menopause/find-provider', 'article', true),
     ('general', 'Your Guide to Women''s Health Screenings', 'Recommended screening schedule: mammograms (age 40+), cervical cancer screening (age 21+), bone density (age 65+), and blood pressure checks.', '/resources/general/screenings', 'article', true),
     ('general', 'Health Insurance Navigation', 'Understanding your coverage: in-network vs out-of-network, prior authorization, copays, deductibles, and how to appeal denied claims.', '/resources/general/insurance', 'article', true),
     ('general', 'Telehealth: How to Prepare for Your Virtual Visit', 'Tips for a successful telehealth appointment: test your connection, prepare your questions, find a private space, and have your medication list ready.', '/resources/general/telehealth', 'article', true)
     ON CONFLICT DO NOTHING`,
    );
    console.log("[seed] Resources inserted.");
  } catch (err) {
    console.warn("[seed] Resource insert skipped:", err instanceof Error ? err.message : String(err));
  }

  console.log("[seed] Database seed complete.");
}
