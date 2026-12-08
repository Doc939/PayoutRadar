-- Preserve original app profile/proof rows without granting new Neon identities access.
-- No auth.users passwords, tokens, or legacy sessions are imported.
CREATE SCHEMA IF NOT EXISTS legacy_import;
REVOKE ALL ON SCHEMA legacy_import FROM PUBLIC;
CREATE TABLE IF NOT EXISTS legacy_import.profiles (
 id uuid PRIMARY KEY,
 username text NOT NULL CHECK (char_length(username) BETWEEN 3 AND 24),
 role text NOT NULL DEFAULT 'user' CHECK (role IN ('user','moderator','admin')),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS legacy_import.payout_proofs (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 firm_slug text NOT NULL,
 amount_usd numeric(12,2) NOT NULL CHECK (amount_usd > 0),
 date_requested date NOT NULL,
 date_received date,
 account_type text,
 payout_method text,
 note text CHECK (char_length(note) <= 600),
 screenshot_path text NOT NULL,
 status text NOT NULL DEFAULT 'unverified' CHECK (status IN ('unverified','verified')),
 created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE legacy_import.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE legacy_import.payout_proofs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA legacy_import FROM PUBLIC;
