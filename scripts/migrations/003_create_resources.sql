CREATE TABLE resources (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamptz DEFAULT now(),
  name text,
  org_type text,
  county text,
  address text,
  zip_code text,
  phone text,
  hours text,
  services text,
  is_active bool DEFAULT true,
  last_verified date,
  latitude float4,
  longitude float4
);
