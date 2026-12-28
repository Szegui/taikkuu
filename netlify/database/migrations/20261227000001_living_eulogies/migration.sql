-- Living eulogies. Only adds tables: the September "bottles" tables are left alone.

CREATE TABLE tributes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organiser_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipient_name TEXT NOT NULL,
  occasion TEXT NOT NULL DEFAULT '',
  give_on DATE,
  opening TEXT NOT NULL DEFAULT '',
  invite_token TEXT NOT NULL UNIQUE,
  gift_token TEXT NOT NULL UNIQUE,
  given_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX tributes_organiser_id_idx ON tributes(organiser_id);

CREATE TABLE contributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tribute_id UUID NOT NULL REFERENCES tributes(id) ON DELETE CASCADE,
  edit_token TEXT NOT NULL UNIQUE,
  author_name TEXT NOT NULL,
  relation TEXT NOT NULL DEFAULT '',
  -- [{"prompt": "...", "text": "..."}]; prompt is '' for words written freely
  answers JSONB NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'included', 'left_out')),
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX contributions_tribute_id_idx ON contributions(tribute_id);

-- Photos and voice recordings live beside the words, so deleting a tribute
-- really deletes everything in it.
CREATE TABLE contribution_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contribution_id UUID NOT NULL REFERENCES contributions(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('photo', 'voice')),
  content_type TEXT NOT NULL,
  data BYTEA NOT NULL,
  UNIQUE (contribution_id, kind)
);

CREATE TABLE login_failures (
  email TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX login_failures_email_idx ON login_failures(email, created_at);
