ALTER TABLE checkins
ADD COLUMN incentive_code text,
ADD COLUMN incentive_redeemed bool DEFAULT false;
