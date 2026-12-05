-- NDL accounts schema.
-- Run this once against the Neon database (Neon console -> SQL Editor,
-- paste, run). Safe to re-run: every statement is guarded.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS ndl_users (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Which sign-in service this account came from, and that service's own id
  -- for the player. Together these are the identity; everything else is
  -- cosmetic and refreshed on each sign-in.
  provider            text NOT NULL CHECK (provider IN ('discord', 'google')),
  provider_account_id text NOT NULL,

  display_name        text NOT NULL,
  avatar_url          text,

  created_at          timestamptz NOT NULL DEFAULT now(),
  last_seen_at        timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT ndl_users_provider_account_key UNIQUE (provider, provider_account_id)
);

CREATE INDEX IF NOT EXISTS ndl_users_last_seen_idx ON ndl_users (last_seen_at DESC);
