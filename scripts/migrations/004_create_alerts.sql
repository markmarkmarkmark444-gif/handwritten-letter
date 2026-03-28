CREATE TABLE alerts (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamptz DEFAULT now(),
  alert_type text,
  county text,
  zip_code text,
  substance text,
  description text,
  severity text,
  source text,
  is_active bool DEFAULT true,
  resolved_at timestamptz
);
