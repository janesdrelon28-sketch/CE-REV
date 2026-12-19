-- =====================================================================
-- CELE MASTERY v2.0 — Lifetime Licensing, Device Limits, CMS & Security
-- One-Time Payment -> Permanent Lifetime Access (Zero Subscriptions)
-- =====================================================================

-- 1. Lifetime Access Codes (Hashed storage only; never store plaintext codes)
CREATE TABLE IF NOT EXISTS lifetime_licenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code_hash TEXT NOT NULL UNIQUE,
  code_mask TEXT NOT NULL, -- e.g. CELE-7K4M-••••-••••
  status TEXT NOT NULL DEFAULT 'unredeemed' CHECK (status IN ('unredeemed', 'active', 'revoked')),
  max_devices INTEGER NOT NULL DEFAULT 2 CHECK (max_devices >= 1 AND max_devices <= 10),
  payment_reference TEXT,
  is_complimentary BOOLEAN DEFAULT FALSE,
  redeemed_by_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  redeemed_by_email TEXT,
  redeemed_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  revoke_reason TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_licenses_hash ON lifetime_licenses(code_hash);
CREATE INDEX IF NOT EXISTS idx_licenses_email ON lifetime_licenses(redeemed_by_email);
CREATE INDEX IF NOT EXISTS idx_licenses_status ON lifetime_licenses(status);

-- 2. Device Registrations per Lifetime License
CREATE TABLE IF NOT EXISTS device_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  license_id UUID NOT NULL REFERENCES lifetime_licenses(id) ON DELETE CASCADE,
  device_hash TEXT NOT NULL,
  device_label TEXT NOT NULL,
  last_seen_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (license_id, device_hash)
);

-- 3. Integrated Reviewer PDF Documents (Private Storage Bucket)
CREATE TABLE IF NOT EXISTS reviewer_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  exam_group TEXT NOT NULL CHECK (exam_group IN ('MSTC', 'HGE', 'PSAD', 'GENERAL')),
  folder_name TEXT NOT NULL DEFAULT 'General Reviewers',
  filename TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL DEFAULT 0,
  mime_type TEXT NOT NULL DEFAULT 'application/pdf',
  storage_path TEXT NOT NULL,
  published BOOLEAN DEFAULT TRUE,
  uploaded_by TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Platform Announcements (Admin CMS -> Student Dashboard)
CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Update' CHECK (category IN ('New Reviewer', 'New Questions', 'Platform Update', 'Notice')),
  published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Admin Audit Logs
CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  target TEXT NOT NULL,
  details_json JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Strict Row-Level Security (Principle of Least Privilege)
ALTER TABLE lifetime_licenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE device_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviewer_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- Students can ONLY read their own bound license record (never other students' or unredeemed codes)
CREATE POLICY "Student reads own lifetime license"
  ON lifetime_licenses FOR SELECT
  USING (auth.uid() = redeemed_by_user_id);

-- Students can read their own registered devices
CREATE POLICY "Student reads own devices"
  ON device_registrations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM lifetime_licenses l
      WHERE l.id = device_registrations.license_id
        AND l.redeemed_by_user_id = auth.uid()
    )
  );

-- Published announcements readable by authenticated users
CREATE POLICY "Read published announcements"
  ON announcements FOR SELECT
  USING (published = TRUE);

-- Published reviewer documents readable ONLY by users with an active lifetime license
CREATE POLICY "Licensed students read published reviewers"
  ON reviewer_documents FOR SELECT
  USING (
    published = TRUE
    AND EXISTS (
      SELECT 1 FROM lifetime_licenses l
      WHERE l.redeemed_by_user_id = auth.uid()
        AND l.status = 'active'
    )
  );

-- Admin audit logs: service-role / backend only (zero client access)
CREATE POLICY "Deny direct client access to audit logs"
  ON admin_audit_logs FOR ALL
  USING (FALSE);
