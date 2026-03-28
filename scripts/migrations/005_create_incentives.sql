CREATE TABLE incentives (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamptz DEFAULT now(),
  incentive_code text UNIQUE,
  anonymous_token text,
  amount_usd float4,
  incentive_type text,
  redeemed bool DEFAULT false,
  redeemed_at timestamptz,
  delivery_method text,
  county text
);
