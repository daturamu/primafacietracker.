-- Herwell Database Schema
-- PostgreSQL (Neon serverless)
-- All PHI fields are encrypted at rest; see column-level encryption notes below.

-- Enable pgcrypto for gen_random_uuid() and encryption helpers
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================================
-- 1. Users (auth accounts)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email       TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role        TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);

-- ============================================================
-- 2. Profiles (user profile info — contains PHI)
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  display_name        TEXT,
  -- Location (used for provider matching)
  city                TEXT,
  state               TEXT,
  zip_code            TEXT,
  lat                 DOUBLE PRECISION,
  lng                 DOUBLE PRECISION,
  -- Care focus
  care_focus          TEXT[] DEFAULT '{}' CHECK (array_length(care_focus, 1) IS NULL OR care_focus <@ ARRAY['postpartum', 'menopause']::TEXT[]),
  -- Preferences
  preferred_specialties TEXT[] DEFAULT '{}',
  date_of_birth       DATE,  -- PHI — consider encryption for production
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles (user_id);

-- ============================================================
-- 3. Providers (specialist/provider directory — no PHI)
-- ============================================================
CREATE TABLE IF NOT EXISTS providers (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                  TEXT NOT NULL,
  specialty             TEXT NOT NULL,
  sub_specialties       TEXT[] DEFAULT '{}',
  npi_number            TEXT UNIQUE,  -- National Provider Identifier
  address_line1         TEXT,
  address_line2         TEXT,
  city                  TEXT,
  state                 TEXT,
  zip_code              TEXT,
  lat                   DOUBLE PRECISION,
  lng                   DOUBLE PRECISION,
  phone                 TEXT,
  website               TEXT,
  accepting_patients    BOOLEAN DEFAULT true,
  trained_in_postpartum BOOLEAN DEFAULT false,
  trained_in_menopause  BOOLEAN DEFAULT false,
  accepts_medicaid      BOOLEAN DEFAULT false,
  accepts_sliding_scale BOOLEAN DEFAULT false,
  telehealth            TEXT DEFAULT 'in_person' CHECK (telehealth IN ('in_person', 'virtual', 'both')),
  insurance_accepted    TEXT[] DEFAULT '{}',
  about_bio             TEXT,
  languages             TEXT[] DEFAULT '{}',
  rating                DOUBLE PRECISION DEFAULT 0,
  review_count          INTEGER DEFAULT 0,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_providers_specialty ON providers (specialty);
CREATE INDEX IF NOT EXISTS idx_providers_location ON providers (state, city);
CREATE INDEX IF NOT EXISTS idx_providers_postpartum ON providers (trained_in_postpartum);
CREATE INDEX IF NOT EXISTS idx_providers_menopause ON providers (trained_in_menopause);
CREATE INDEX IF NOT EXISTS idx_providers_accepting ON providers (accepting_patients);

-- ============================================================
-- 4. Appointments (user appointments — contains PHI)
-- ============================================================
CREATE TABLE IF NOT EXISTS appointments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider_id UUID NOT NULL REFERENCES providers(id) ON DELETE CASCADE,
  scheduled_date TIMESTAMPTZ NOT NULL,
  status      TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'no_show')),
  notes       TEXT,  -- PHI — consider encryption for production
  follow_up_notes TEXT,  -- PHI
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_appointments_user_id ON appointments (user_id);
CREATE INDEX IF NOT EXISTS idx_appointments_provider_id ON appointments (provider_id);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments (status);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments (scheduled_date);

-- ============================================================
-- 5. Visit Summaries (plain-language summaries of doctor visits — PHI)
-- ============================================================
CREATE TABLE IF NOT EXISTS visit_summaries (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id       UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  user_id              UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plain_language_summary TEXT NOT NULL,
  -- Original clinical notes: in production, encrypt this column at the application layer
  original_notes_encrypted TEXT,  -- encrypted clinical notes
  key_points           TEXT[] DEFAULT '{}',
  next_steps           TEXT[] DEFAULT '{}',
  medications_prescribed TEXT[] DEFAULT '{}',
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_visit_summaries_appointment ON visit_summaries (appointment_id);
CREATE INDEX IF NOT EXISTS idx_visit_summaries_user_id ON visit_summaries (user_id);

-- ============================================================
-- 6. Medications (user medications tracking — PHI)
-- ============================================================
CREATE TABLE IF NOT EXISTS medications (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,            -- PHI — medication name
  dosage          TEXT,                     -- e.g. "100mg"
  frequency       TEXT,                     -- e.g. "once daily"
  route           TEXT DEFAULT 'oral',      -- e.g. oral, topical, injection
  prescribed_by   UUID REFERENCES providers(id) ON DELETE SET NULL,
  start_date      DATE NOT NULL,
  end_date        DATE,
  is_active       BOOLEAN DEFAULT true,
  notes           TEXT,                     -- PHI
  adherence_data  JSONB DEFAULT '{}'::jsonb, -- adherence tracking (dates taken/missed)
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_medications_user_id ON medications (user_id);
CREATE INDEX IF NOT EXISTS idx_medications_active ON medications (user_id, is_active);

-- ============================================================
-- 7. Check-ups (check-up/wellness visit tracking — PHI)
-- ============================================================
CREATE TABLE IF NOT EXISTS checkups (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type            TEXT NOT NULL,             -- e.g. 'postpartum_depression_screening', 'mammogram', 'bone_density'
  due_date        DATE NOT NULL,
  completed_date  DATE,
  status          TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'overdue', 'cancelled')),
  notes           TEXT,                      -- PHI
  reminder_sent   BOOLEAN DEFAULT false,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_checkups_user_id ON checkups (user_id);
CREATE INDEX IF NOT EXISTS idx_checkups_status ON checkups (status);
CREATE INDEX IF NOT EXISTS idx_checkups_due_date ON checkups (due_date);

-- ============================================================
-- 8. Care Plans (personalized care plans — PHI)
-- ============================================================
CREATE TABLE IF NOT EXISTS care_plans (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_json   JSONB NOT NULL DEFAULT '{}'::jsonb,  -- flexible plan structure
  is_active   BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_care_plans_user_id ON care_plans (user_id);

-- ============================================================
-- 9. Survey Responses (anonymous survey data)
-- ============================================================
CREATE TABLE IF NOT EXISTS survey_responses (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  anonymous_id    TEXT NOT NULL,   -- client-generated anonymous identifier
  survey_type     TEXT NOT NULL,   -- e.g. 'satisfaction', 'symptom_tracker'
  responses_json  JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_survey_anonymous_id ON survey_responses (anonymous_id);
CREATE INDEX IF NOT EXISTS idx_survey_type ON survey_responses (survey_type);

-- ============================================================
-- 10. Resources (condition-specific resources)
-- ============================================================
CREATE TABLE IF NOT EXISTS resources (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  condition   TEXT NOT NULL,       -- e.g. 'postpartum', 'menopause', 'general'
  title       TEXT NOT NULL,
  content     TEXT NOT NULL,
  url         TEXT,
  category    TEXT DEFAULT 'article',  -- e.g. article, video, support_group, hotline
  tags        TEXT[] DEFAULT '{}',
  is_published BOOLEAN DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_resources_condition ON resources (condition);
CREATE INDEX IF NOT EXISTS idx_resources_published ON resources (is_published);

-- ============================================================
-- 11. Subscription Plans (product catalog — no PHI)
-- ============================================================
CREATE TABLE IF NOT EXISTS subscription_plans (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stripe_price_id TEXT UNIQUE NOT NULL,
  stripe_product_id TEXT NOT NULL,
  name            TEXT NOT NULL,
  description     TEXT,
  tier            TEXT NOT NULL CHECK (tier IN ('free', 'premium')),
  interval        TEXT NOT NULL CHECK (interval IN ('month', 'year')),
  amount_cents    INTEGER NOT NULL,
  currency        TEXT NOT NULL DEFAULT 'usd',
  is_active       BOOLEAN DEFAULT true,
  features        JSONB DEFAULT '[]'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_subscription_plans_tier ON subscription_plans (tier);
CREATE INDEX IF NOT EXISTS idx_subscription_plans_active ON subscription_plans (is_active);

-- ============================================================
-- 12. User Subscriptions (tracks user's subscription — PHI)
-- ============================================================
CREATE TABLE IF NOT EXISTS user_subscriptions (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_id               UUID REFERENCES subscription_plans(id) ON DELETE SET NULL,
  stripe_subscription_id TEXT UNIQUE,
  stripe_customer_id    TEXT,
  status                TEXT NOT NULL DEFAULT 'inactive' CHECK (status IN ('active', 'inactive', 'past_due', 'canceled', 'trialing', 'incomplete')),
  current_period_start  TIMESTAMPTZ,
  current_period_end    TIMESTAMPTZ,
  cancel_at_period_end  BOOLEAN DEFAULT false,
  trial_end             TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user_id ON user_subscriptions (user_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_status ON user_subscriptions (status);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_stripe ON user_subscriptions (stripe_subscription_id);

-- ============================================================
-- 13. Subscription Events (Stripe webhook event log — no PHI)
-- ============================================================
CREATE TABLE IF NOT EXISTS subscription_events (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stripe_event_id TEXT UNIQUE NOT NULL,
  event_type      TEXT NOT NULL,
  subscription_id TEXT,
  customer_id     TEXT,
  data_json       JSONB DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_subscription_events_stripe_id ON subscription_events (stripe_event_id);
CREATE INDEX IF NOT EXISTS idx_subscription_events_type ON subscription_events (event_type);
