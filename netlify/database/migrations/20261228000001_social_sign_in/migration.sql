-- People sign in with Google or Facebook instead of an email and password.

CREATE TABLE user_identities (
  provider TEXT NOT NULL CHECK (provider IN ('google', 'facebook')),
  subject TEXT NOT NULL,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (provider, subject),
  UNIQUE (user_id, provider)
);

ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL;
-- Facebook accounts made with a phone number have no email address.
ALTER TABLE users ALTER COLUMN email DROP NOT NULL;

DROP TABLE login_failures;
