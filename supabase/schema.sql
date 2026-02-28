CREATE TABLE IF NOT EXISTS salary_entries (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at           TIMESTAMPTZ DEFAULT now(),
  role                 TEXT NOT NULL,
  sector               TEXT NOT NULL,
  years_experience     INT NOT NULL,
  city                 TEXT NOT NULL,
  company_size         TEXT NOT NULL,
  education_level      TEXT NOT NULL,
  gross_monthly_salary INT NOT NULL,
  contract_type        TEXT NOT NULL,
  work_hours_per_week  INT NOT NULL DEFAULT 40,
  approved             BOOLEAN DEFAULT true
);

-- Row Level Security
ALTER TABLE salary_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read" ON salary_entries
  FOR SELECT USING (approved = true);

CREATE POLICY "public insert" ON salary_entries
  FOR INSERT WITH CHECK (true);
