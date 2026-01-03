-- db/schema.sql

CREATE TABLE IF NOT EXISTS phishbox_users (
  id           BIGSERIAL PRIMARY KEY,
  username     TEXT NOT NULL UNIQUE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS phishbox_emails (
  id           INTEGER PRIMARY KEY,
  subject      TEXT NOT NULL,
  is_phish     BOOLEAN NOT NULL,
  tactics      TEXT[] NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS phishbox_answers (
  id              BIGSERIAL PRIMARY KEY,
  user_id         BIGINT NOT NULL REFERENCES phishbox_users(id) ON DELETE CASCADE,
  email_id        INTEGER NOT NULL REFERENCES phishbox_emails(id) ON DELETE CASCADE,
  classification  TEXT NOT NULL CHECK (classification IN ('real','phish')),
  correct         BOOLEAN NOT NULL,
  answered_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, email_id)
);

CREATE INDEX IF NOT EXISTS idx_phishbox_answers_user ON phishbox_answers(user_id);
CREATE INDEX IF NOT EXISTS idx_phishbox_answers_email ON phishbox_answers(email_id);
