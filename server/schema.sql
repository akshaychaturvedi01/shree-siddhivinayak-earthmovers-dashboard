CREATE TABLE IF NOT EXISTS owners (
  id SERIAL PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS equipment (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  tag TEXT
);
ALTER TABLE equipment ADD COLUMN IF NOT EXISTS tag TEXT;
CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  place TEXT,
  description TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS enquiries (
  id SERIAL PRIMARY KEY,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  equipment TEXT NOT NULL,
  location TEXT NOT NULL,
  message TEXT,
  status TEXT DEFAULT 'New',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE enquiries
  ADD COLUMN IF NOT EXISTS project_type TEXT,
  ADD COLUMN IF NOT EXISTS start_date DATE,
  ADD COLUMN IF NOT EXISTS duration TEXT,
  ADD COLUMN IF NOT EXISTS quantity INTEGER CHECK (quantity > 0);
CREATE TABLE IF NOT EXISTS fleet (
  id SERIAL PRIMARY KEY,
  machine_code TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'Available' CHECK (status IN ('Available', 'Busy')),
  name TEXT,
  customer TEXT,
  site TEXT,
  phone TEXT,
  start_date DATE,
  expected_return DATE
);
ALTER TABLE fleet
  ADD COLUMN IF NOT EXISTS name TEXT,
  ADD COLUMN IF NOT EXISTS customer TEXT,
  ADD COLUMN IF NOT EXISTS site TEXT,
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS start_date DATE,
  ADD COLUMN IF NOT EXISTS expected_return DATE;
INSERT INTO fleet (machine_code, name, status)
SELECT 'MIX-' || LPAD(i::text, 2, '0'), 'Transit Mixer ' || LPAD(i::text, 2, '0'), 'Available'
FROM generate_series(1, 7) AS i
ON CONFLICT (machine_code) DO NOTHING;

CREATE TABLE IF NOT EXISTS fleet_bookings (
  id SERIAL PRIMARY KEY,
  fleet_id INTEGER NOT NULL REFERENCES fleet(id),
  customer TEXT,
  phone TEXT,
  site TEXT,
  start_date DATE,
  expected_return DATE,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CHECK (expected_return IS NULL OR start_date IS NULL OR expected_return >= start_date)
);
CREATE UNIQUE INDEX IF NOT EXISTS one_active_booking_per_mixer
  ON fleet_bookings(fleet_id) WHERE completed_at IS NULL;
CREATE OR REPLACE FUNCTION record_fleet_booking() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'Busy' THEN
    INSERT INTO fleet_bookings (fleet_id, customer, phone, site, start_date, expected_return)
    VALUES (NEW.id, NEW.customer, NEW.phone, NEW.site, NEW.start_date, NEW.expected_return)
    ON CONFLICT (fleet_id) WHERE completed_at IS NULL DO UPDATE SET
      customer = EXCLUDED.customer, phone = EXCLUDED.phone, site = EXCLUDED.site,
      start_date = EXCLUDED.start_date, expected_return = EXCLUDED.expected_return;
  ELSIF NEW.status = 'Available' AND OLD.status = 'Busy' THEN
    UPDATE fleet_bookings SET completed_at = NOW()
    WHERE fleet_id = NEW.id AND completed_at IS NULL;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS fleet_booking_history ON fleet;
CREATE TRIGGER fleet_booking_history AFTER UPDATE ON fleet
FOR EACH ROW EXECUTE FUNCTION record_fleet_booking();

INSERT INTO equipment (name, category, description, image_url, tag)
SELECT name, category, description, image_url, tag FROM (VALUES
 ('Ajax Fiori Transit Mixer','Concrete Equipment','Concrete production and delivery support.','https://images.unsplash.com/photo-1580901368919-7738efb0f87e?auto=format&fit=crop&w=1000&q=85','Concrete work'),
 ('Concrete Pump','Concrete Equipment','Concrete placement for slabs and roofs.','https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1000&q=85','Roof casting'),
 ('Road Roller','Road Equipment','Road surface preparation and compaction.','https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=1000&q=85','Road projects'),
 ('Soil Compactor','Road Equipment','Ground preparation and soil compaction.','https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1000&q=85','Ground work'),
 ('Centering Plates','Construction Accessories','Formwork and shuttering support.','https://images.unsplash.com/photo-1517581177682-a085bb7ffb15?auto=format&fit=crop&w=1000&q=85','Shuttering')
) AS seed(name, category, description, image_url, tag)
WHERE NOT EXISTS (SELECT 1 FROM equipment WHERE equipment.name = seed.name);
