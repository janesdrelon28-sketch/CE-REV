-- ============================================================
-- CELE MASTERY — Supabase / PostgreSQL Schema & RLS Migration
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. User Profiles & Study Preferences
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  target_exam_date DATE,
  daily_study_hours NUMERIC(4,2) DEFAULT 4.0,
  numerical_tolerance_pct NUMERIC(5,2) DEFAULT 1.5,
  xp INTEGER DEFAULT 0,
  streak_days INTEGER DEFAULT 0,
  last_study_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. CELE Subject Hierarchy (PRC 35% MSTC, 30% HGE, 35% PSAD)
CREATE TABLE IF NOT EXISTS subjects (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  exam_group TEXT NOT NULL CHECK (exam_group IN ('MSTC', 'HGE', 'PSAD')),
  prc_weight_pct NUMERIC(5,2) NOT NULL,
  is_official_prc BOOLEAN DEFAULT TRUE,
  description TEXT
);

CREATE TABLE IF NOT EXISTS topics (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  is_official_prc BOOLEAN DEFAULT TRUE,
  difficulty TEXT CHECK (difficulty IN ('Beginner', 'Basic', 'Intermediate', 'Advanced', 'Board Exam Level')),
  prerequisite_topic_ids TEXT[] DEFAULT '{}'
);

-- 3. Google Drive & Local Source Documents Inventory
CREATE TABLE IF NOT EXISTS source_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  drive_file_id TEXT,
  original_filename TEXT NOT NULL,
  drive_path TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size_bytes BIGINT DEFAULT 0,
  sha256_hash TEXT,
  is_duplicate BOOLEAN DEFAULT FALSE,
  duplicate_of_id UUID REFERENCES source_documents(id) ON DELETE SET NULL,
  assigned_group TEXT CHECK (assigned_group IN ('MSTC', 'HGE', 'PSAD', 'UNASSIGNED')),
  assigned_topic_id TEXT REFERENCES topics(id) ON DELETE SET NULL,
  processing_status TEXT NOT NULL CHECK (
    processing_status IN (
      'Discovered', 'Pending import', 'Imported', 'Processing',
      'Processed', 'Needs manual review', 'Unsupported', 'Failed'
    )
  ),
  extracted_pages INTEGER DEFAULT 0,
  extracted_text TEXT,
  ocr_used BOOLEAN DEFAULT FALSE,
  error_message TEXT,
  storage_path TEXT,
  drive_modified_time TIMESTAMPTZ,
  imported_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_source_docs_user ON source_documents(user_id);
CREATE INDEX IF NOT EXISTS idx_source_docs_drive_id ON source_documents(drive_file_id);
CREATE INDEX IF NOT EXISTS idx_source_docs_status ON source_documents(processing_status);

-- 4. Lessons, Formulas, Problems & Flashcards
CREATE TABLE IF NOT EXISTS lessons (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id TEXT NOT NULL REFERENCES subjects(id),
  topic_id TEXT NOT NULL REFERENCES topics(id),
  title TEXT NOT NULL,
  provenance TEXT NOT NULL CHECK (provenance IN ('Drive Source', 'Verified CELE Reference', 'AI Supplementary', 'Needs Review')),
  source_document_id UUID REFERENCES source_documents(id) ON DELETE SET NULL,
  source_page_ref TEXT,
  content_json JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS formulas (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL REFERENCES subjects(id),
  topic_id TEXT NOT NULL REFERENCES topics(id),
  name TEXT NOT NULL,
  latex TEXT NOT NULL,
  variables_json JSONB NOT NULL,
  units TEXT NOT NULL,
  application TEXT,
  assumptions TEXT,
  provenance TEXT NOT NULL,
  source_ref TEXT
);

CREATE TABLE IF NOT EXISTS problems (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL REFERENCES subjects(id),
  topic_id TEXT NOT NULL REFERENCES topics(id),
  difficulty TEXT NOT NULL,
  question_type TEXT NOT NULL,
  statement TEXT NOT NULL,
  given_json JSONB,
  required TEXT,
  options_json JSONB,
  correct_answer TEXT NOT NULL,
  correct_numeric DOUBLE PRECISION,
  unit TEXT,
  tolerance_pct DOUBLE PRECISION DEFAULT 1.5,
  solution_steps_json JSONB NOT NULL,
  provenance TEXT NOT NULL,
  source_ref TEXT
);

-- 5. User Activity, Progress, Notes, Bookmarks, Mistakes, Exams, Planner
CREATE TABLE IF NOT EXISTS lesson_progress (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  bookmarked BOOLEAN DEFAULT FALSE,
  flagged_difficult BOOLEAN DEFAULT FALSE,
  highlights_json JSONB DEFAULT '[]',
  personal_notes TEXT DEFAULT '',
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS exam_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mode TEXT NOT NULL,
  exam_group TEXT,
  total_questions INTEGER NOT NULL,
  correct_count INTEGER NOT NULL,
  score_pct NUMERIC(5,2) NOT NULL,
  duration_seconds INTEGER NOT NULL,
  answers_json JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mistake_notebook (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  problem_id TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  topic_id TEXT NOT NULL,
  user_answer TEXT,
  correct_answer TEXT NOT NULL,
  mistake_count INTEGER DEFAULT 1,
  resolved BOOLEAN DEFAULT FALSE,
  last_missed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS personal_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  folder TEXT DEFAULT 'General',
  subject_id TEXT,
  topic_id TEXT,
  tags TEXT[] DEFAULT '{}',
  content_markdown TEXT NOT NULL,
  bookmarked BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS study_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  subject_id TEXT,
  duration_minutes INTEGER NOT NULL,
  xp_earned INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS flashcard_reviews (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  card_id TEXT NOT NULL,
  ease_factor DOUBLE PRECISION DEFAULT 2.5,
  interval_days INTEGER DEFAULT 1,
  repetitions INTEGER DEFAULT 0,
  next_review_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, card_id)
);

-- 6. Row-Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE source_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE mistake_notebook ENABLE ROW LEVEL SECURITY;
ALTER TABLE personal_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcard_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users own profile" ON profiles FOR ALL USING (auth.uid() = id);
CREATE POLICY "Users own source documents" ON source_documents FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own lesson progress" ON lesson_progress FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own exam attempts" ON exam_attempts FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own mistakes" ON mistake_notebook FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own notes" ON personal_notes FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own sessions" ON study_sessions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own flashcards" ON flashcard_reviews FOR ALL USING (auth.uid() = user_id);
