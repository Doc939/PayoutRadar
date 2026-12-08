-- Fresh Neon schema, not a copy of the paused Supabase database.
CREATE TABLE IF NOT EXISTS public.firms (
 slug text PRIMARY KEY CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(slug)<=100),
 name text NOT NULL CHECK (length(name) BETWEEN 1 AND 200),
 logo_url text, markets text[] NOT NULL DEFAULT '{}',country text,founded integer,
 price_from numeric CHECK (price_from>=0),max_allocation text,payout_split text,payout_frequency text,
 drawdown_type text,consistency_rule text,min_trading_days integer CHECK (min_trading_days>=0),
 platforms text[] NOT NULL DEFAULT '{}',promo_discount text,promo_code text,affiliate_url text NOT NULL DEFAULT '#',
 score_payout_reliability numeric CHECK (score_payout_reliability BETWEEN 0 AND 10),
 score_rule_transparency numeric CHECK (score_rule_transparency BETWEEN 0 AND 10),
 score_dispute_handling numeric CHECK (score_dispute_handling BETWEEN 0 AND 10),
 blurb text,sort_order integer NOT NULL DEFAULT 0,
 created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.profiles (
 -- Managed Auth IDs are strings. Provision roles manually after matching users.
 id text PRIMARY KEY,username text NOT NULL,role text NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin'))
);
ALTER TABLE public.firms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.firms,public.profiles FROM PUBLIC;
-- Server-only DB owner queries bypass RLS; each write checks the verified session
-- and profiles.role in the server action. No public Data API is configured.
