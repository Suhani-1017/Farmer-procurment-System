/*
# KisanSetu - Create core database schema

1. Purpose
This migration creates the database backend for the KisanSetu farmer crop
procurement demonstration app. It replaces the previous browser-only
localStorage data with persistent Supabase tables so farmer registrations,
crop applications, and admin actions survive across devices and reloads.

2. New Tables
- `crops`        - Master list of crops with MSP (Minimum Support Price), season, Hindi name.
- `centres`      - Procurement centres (mandis) where farmers sell produce.
- `schedules`    - Procurement slots tying a crop to a centre on a date with capacity.
- `farmers`      - Registered farmer profiles (name, mobile, village, district, state, etc.).
- `applications` - A farmer's crop submission tied to a schedule slot, with token and status.
- `announcements`- Notice-board items shown on the home/schedule pages.

3. Columns (key fields)
- crops: id (text PK), name, hindi_name, season, min_price (int), unit.
- centres: id (text PK), name, district, state, capacity (int).
- schedules: id (text PK), crop_id (FK->crops), centre_id (FK->centres),
  proc_date (date), slots (int), booked (int), time_window (text).
- farmers: id (text PK), name, mobile (unique), village, district, state,
  preferred_language, land_holding (numeric), password, created_at.
- applications: id (text PK), farmer_id (FK->farmers), crop_id (FK->crops),
  centre_id (FK->centres), schedule_id (FK->schedules), quantity (numeric),
  unit, token_no, status, submitted_on (date), appointment_date (date),
  appointment_time (text), payment_amount (int, nullable), created_at.
- announcements: id (text PK), title, body, tag, created_at.

4. Security (RLS)
- This is a single-tenant demonstration app with NO sign-in screen requirement
  at the database layer (the app has its own simple farmer login stored in the
  farmers table, not Supabase Auth). Therefore all policies use
  `TO anon, authenticated` so the anon-key frontend client can read and write.
- RLS is enabled on every table.
- Four separate policies (select/insert/update/delete) per table.
- `USING (true)` / `WITH CHECK (true)` is acceptable here because the data is
  intentionally shared/public for this demonstration app.

5. Seed Data
- Inserts the existing crops, centres, schedules, farmers, applications, and
  announcements so the app launches with the same demo content it had under
  localStorage. Uses `ON CONFLICT DO NOTHING` so re-running is safe.

6. Notes
- All INSERTs use ON CONFLICT (id) DO NOTHING to be idempotent.
- Schedule rows reference crop_id and centre_id (foreign keys) while the
  application rows also reference schedule_id, farmer_id, crop_id, centre_id.
- The demo farmers carry a plaintext `password` column only because this is a
  beginner demonstration app with its own simple login flow; it is NOT using
  Supabase Auth.
*/

-- ---------- crops ----------
CREATE TABLE IF NOT EXISTS crops (
  id text PRIMARY KEY,
  name text NOT NULL,
  hindi_name text NOT NULL,
  season text NOT NULL,
  min_price integer NOT NULL,
  unit text NOT NULL DEFAULT 'quintal'
);
ALTER TABLE crops ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_crops" ON crops;
CREATE POLICY "anon_select_crops" ON crops FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_crops" ON crops;
CREATE POLICY "anon_insert_crops" ON crops FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_crops" ON crops;
CREATE POLICY "anon_update_crops" ON crops FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_crops" ON crops;
CREATE POLICY "anon_delete_crops" ON crops FOR DELETE
  TO anon, authenticated USING (true);

-- ---------- centres ----------
CREATE TABLE IF NOT EXISTS centres (
  id text PRIMARY KEY,
  name text NOT NULL,
  district text NOT NULL,
  state text NOT NULL,
  capacity integer NOT NULL DEFAULT 0
);
ALTER TABLE centres ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_centres" ON centres;
CREATE POLICY "anon_select_centres" ON centres FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_centres" ON centres;
CREATE POLICY "anon_insert_centres" ON centres FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_centres" ON centres;
CREATE POLICY "anon_update_centres" ON centres FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_centres" ON centres;
CREATE POLICY "anon_delete_centres" ON centres FOR DELETE
  TO anon, authenticated USING (true);

-- ---------- schedules ----------
CREATE TABLE IF NOT EXISTS schedules (
  id text PRIMARY KEY,
  crop_id text NOT NULL REFERENCES crops(id) ON DELETE CASCADE,
  centre_id text NOT NULL REFERENCES centres(id) ON DELETE CASCADE,
  proc_date date NOT NULL,
  slots integer NOT NULL DEFAULT 0,
  booked integer NOT NULL DEFAULT 0,
  time_window text NOT NULL
);
ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_schedules" ON schedules;
CREATE POLICY "anon_select_schedules" ON schedules FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_schedules" ON schedules;
CREATE POLICY "anon_insert_schedules" ON schedules FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_schedules" ON schedules;
CREATE POLICY "anon_update_schedules" ON schedules FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_schedules" ON schedules;
CREATE POLICY "anon_delete_schedules" ON schedules FOR DELETE
  TO anon, authenticated USING (true);

-- ---------- farmers ----------
CREATE TABLE IF NOT EXISTS farmers (
  id text PRIMARY KEY,
  name text NOT NULL,
  mobile text UNIQUE NOT NULL,
  village text NOT NULL,
  district text NOT NULL,
  state text NOT NULL,
  preferred_language text NOT NULL DEFAULT 'English',
  land_holding numeric(10,2) NOT NULL DEFAULT 0,
  password text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE farmers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_farmers" ON farmers;
CREATE POLICY "anon_select_farmers" ON farmers FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_farmers" ON farmers;
CREATE POLICY "anon_insert_farmers" ON farmers FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_farmers" ON farmers;
CREATE POLICY "anon_update_farmers" ON farmers FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_farmers" ON farmers;
CREATE POLICY "anon_delete_farmers" ON farmers FOR DELETE
  TO anon, authenticated USING (true);

-- ---------- applications ----------
CREATE TABLE IF NOT EXISTS applications (
  id text PRIMARY KEY,
  farmer_id text NOT NULL REFERENCES farmers(id) ON DELETE CASCADE,
  crop_id text NOT NULL REFERENCES crops(id) ON DELETE RESTRICT,
  centre_id text NOT NULL REFERENCES centres(id) ON DELETE RESTRICT,
  schedule_id text NOT NULL REFERENCES schedules(id) ON DELETE RESTRICT,
  farmer_name text NOT NULL,
  crop_name text NOT NULL,
  centre_name text NOT NULL,
  quantity numeric(10,2) NOT NULL,
  unit text NOT NULL DEFAULT 'quintal',
  token_no text NOT NULL,
  status text NOT NULL DEFAULT 'Submitted',
  submitted_on date NOT NULL DEFAULT CURRENT_DATE,
  appointment_date date,
  appointment_time text,
  payment_amount integer,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_applications" ON applications;
CREATE POLICY "anon_select_applications" ON applications FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_applications" ON applications;
CREATE POLICY "anon_insert_applications" ON applications FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_applications" ON applications;
CREATE POLICY "anon_update_applications" ON applications FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_applications" ON applications;
CREATE POLICY "anon_delete_applications" ON applications FOR DELETE
  TO anon, authenticated USING (true);

-- ---------- announcements ----------
CREATE TABLE IF NOT EXISTS announcements (
  id text PRIMARY KEY,
  title text NOT NULL,
  body text NOT NULL,
  tag text NOT NULL DEFAULT 'Update',
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_announcements" ON announcements;
CREATE POLICY "anon_select_announcements" ON announcements FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_announcements" ON announcements;
CREATE POLICY "anon_insert_announcements" ON announcements FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_announcements" ON announcements;
CREATE POLICY "anon_update_announcements" ON announcements FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_announcements" ON announcements;
CREATE POLICY "anon_delete_announcements" ON announcements FOR DELETE
  TO anon, authenticated USING (true);

-- ---------- Seed: crops ----------
INSERT INTO crops (id, name, hindi_name, season, min_price, unit) VALUES
  ('C001', 'Wheat',         'गेहूं',     'Rabi',   2125, 'quintal'),
  ('C002', 'Rice (Paddy)',  'धान',       'Kharif', 2040, 'quintal'),
  ('C003', 'Maize',         'मक्का',     'Kharif', 1962, 'quintal'),
  ('C004', 'Mustard',       'सरसों',     'Rabi',   5650, 'quintal'),
  ('C005', 'Gram (Chana)',  'चना',       'Rabi',   5440, 'quintal'),
  ('C006', 'Soybean',       'सोयाबीन',   'Kharif', 4892, 'quintal'),
  ('C007', 'Groundnut',     'मूंगफली',   'Kharif', 6377, 'quintal'),
  ('C008', 'Cotton',        'कपास',      'Kharif', 7132, 'quintal')
ON CONFLICT (id) DO NOTHING;

-- ---------- Seed: centres ----------
INSERT INTO centres (id, name, district, state, capacity) VALUES
  ('PC001', 'Krishi Upaj Mandi, Indore',                 'Indore',    'Madhya Pradesh', 1200),
  ('PC002', 'APMC Market Yard, Nashik',                  'Nashik',    'Maharashtra',     980),
  ('PC003', 'Grain Market, Karnal',                      'Karnal',    'Haryana',        1500),
  ('PC004', 'Kisan Seva Kendra, Ludhiana',               'Ludhiana',  'Punjab',         2000),
  ('PC005', 'Primary Market, Jabalpur',                  'Jabalpur',  'Madhya Pradesh',  850),
  ('PC006', 'Krishi Utpadan Mandi Samiti, Lucknow',      'Lucknow',   'Uttar Pradesh',  1100)
ON CONFLICT (id) DO NOTHING;

-- ---------- Seed: schedules ----------
-- crop_id maps to crop name; centre_id maps to centre name.
INSERT INTO schedules (id, crop_id, centre_id, proc_date, slots, booked, time_window) VALUES
  ('SCH001', 'C001', 'PC003', '2026-10-20', 120,  64, '08:00 AM – 02:00 PM'),
  ('SCH002', 'C001', 'PC004', '2026-10-21', 200,  88, '08:00 AM – 04:00 PM'),
  ('SCH003', 'C002', 'PC001', '2026-10-22', 150,  41, '09:00 AM – 03:00 PM'),
  ('SCH004', 'C004', 'PC002', '2026-10-23',  80,  12, '10:00 AM – 02:00 PM'),
  ('SCH005', 'C005', 'PC005', '2026-10-25',  90,  55, '09:00 AM – 01:00 PM'),
  ('SCH006', 'C006', 'PC001', '2026-10-26', 110, 110, '08:00 AM – 03:00 PM'),
  ('SCH007', 'C003', 'PC002', '2026-10-27',  70,  33, '10:00 AM – 02:00 PM'),
  ('SCH008', 'C001', 'PC006', '2026-10-28', 110,  18, '08:00 AM – 03:00 PM')
ON CONFLICT (id) DO NOTHING;

-- ---------- Seed: farmers ----------
INSERT INTO farmers (id, name, mobile, village, district, state, preferred_language, land_holding, password) VALUES
  ('FARM0001', 'Ramesh Patil',   '9876543210', 'Anjangaon', 'Indore',    'Madhya Pradesh', 'English', 3.50, 'demo123'),
  ('FARM0002', 'Harpreet Singh', '9123456780', 'Longowal',  'Ludhiana',  'Punjab',         'Punjabi', 6.00, 'demo123')
ON CONFLICT (id) DO NOTHING;

-- ---------- Seed: applications ----------
INSERT INTO applications (id, farmer_id, crop_id, centre_id, schedule_id, farmer_name, crop_name, centre_name, quantity, unit, token_no, status, submitted_on, appointment_date, appointment_time, payment_amount) VALUES
  ('APP20261018001', 'FARM0001', 'C001', 'PC001', 'SCH001', 'Ramesh Patil',   'Wheat',   'Krishi Upaj Mandi, Indore',      28.0, 'quintal', 'TKN-0142', 'Pending Verification', '2026-10-15', '2026-10-20', '09:30 AM', NULL),
  ('APP20261018002', 'FARM0002', 'C001', 'PC004', 'SCH002', 'Harpreet Singh', 'Wheat',   'Kisan Seva Kendra, Ludhiana',    45.0, 'quintal', 'TKN-0207', 'Verified',             '2026-10-13', '2026-10-21', '11:00 AM', NULL),
  ('APP20261018003', 'FARM0001', 'C006', 'PC001', 'SCH006', 'Ramesh Patil',   'Soybean', 'Krishi Upaj Mandi, Indore',      18.0, 'quintal', 'TKN-0089', 'Payment Processed',    '2026-10-08', '2026-10-12', '08:30 AM', 88056)
ON CONFLICT (id) DO NOTHING;

-- ---------- Seed: announcements ----------
INSERT INTO announcements (id, title, body, tag, created_at) VALUES
  ('A001', 'Wheat procurement begins 20 October in Karnal & Ludhiana centres',
   'Farmers may register and book their token for the upcoming Rabi wheat procurement starting 20 October 2026. Slots open daily from 8 AM.',
   'Rabi 2026', '2026-10-16'),
  ('A002', 'MSP for Mustard raised to ₹5,650 per quintal',
   'The central government has announced an increased Minimum Support Price for mustard for the 2026-27 Rabi season.',
   'MSP Update', '2026-10-14'),
  ('A003', 'New online token booking available for Indore procurement centre',
   'Farmers in the Indore region can now reserve an appointment slot online instead of visiting the centre in person.',
   'New Feature', '2026-10-12'),
  ('A004', 'Soybean procurement fully booked at Indore centre',
   'All slots for the 26 October soybean procurement at Krishi Upaj Mandi, Indore are filled. Please choose an alternate centre.',
   'Capacity Alert', '2026-10-11')
ON CONFLICT (id) DO NOTHING;