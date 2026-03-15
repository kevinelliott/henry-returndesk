-- ReturnDesk Schema Migration
-- Run this in the Supabase SQL Editor at https://supabase.com/dashboard/project/gcmexkcrvstmervllpka/sql

-- Enable pgcrypto extension for gen_random_bytes
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Stores table
CREATE TABLE IF NOT EXISTS stores (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  logo_url TEXT,
  return_window_days INT DEFAULT 30,
  restocking_fee_percent DECIMAL(5,2) DEFAULT 0,
  require_photos BOOLEAN DEFAULT true,
  require_receipt BOOLEAN DEFAULT false,
  refund_methods JSONB DEFAULT '["original_payment","store_credit","exchange"]'::jsonb,
  return_reasons JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  store_id UUID REFERENCES stores(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sku TEXT,
  price DECIMAL(10,2),
  returnable BOOLEAN DEFAULT true,
  return_window_override INT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Return requests table
CREATE TABLE IF NOT EXISTS return_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  store_id UUID REFERENCES stores(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  order_number TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  reason TEXT NOT NULL,
  condition TEXT CHECK (condition IN ('new','like_new','used','damaged')),
  refund_method TEXT CHECK (refund_method IN ('original_payment','store_credit','exchange')),
  status TEXT DEFAULT 'pending_photos' CHECK (status IN ('pending_photos','pending_review','approved','denied','refund_issued','closed')),
  merchant_notes TEXT,
  denial_reason TEXT,
  amount DECIMAL(10,2),
  restocking_fee DECIMAL(10,2) DEFAULT 0,
  refund_amount DECIMAL(10,2),
  tracking_number TEXT,
  token TEXT UNIQUE DEFAULT encode(gen_random_bytes(32), 'hex'),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Return photos table
CREATE TABLE IF NOT EXISTS return_photos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  return_id UUID REFERENCES return_requests(id) ON DELETE CASCADE,
  photo_url TEXT NOT NULL,
  photo_type TEXT CHECK (photo_type IN ('product_condition','defect','packaging','receipt')),
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Return timeline table
CREATE TABLE IF NOT EXISTS return_timeline (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  return_id UUID REFERENCES return_requests(id) ON DELETE CASCADE,
  event_type TEXT CHECK (event_type IN ('created','photos_uploaded','review_started','approved','denied','refund_issued','closed','note_added')),
  description TEXT NOT NULL,
  actor TEXT CHECK (actor IN ('customer','merchant','system')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_return_requests_updated_at
  BEFORE UPDATE ON return_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Enable RLS
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE return_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE return_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE return_timeline ENABLE ROW LEVEL SECURITY;

-- Anon policies (public portal access)
CREATE POLICY "anon_read_stores" ON stores FOR SELECT TO anon USING (true);
CREATE POLICY "anon_read_products" ON products FOR SELECT TO anon USING (true);
CREATE POLICY "anon_read_return_requests" ON return_requests FOR SELECT TO anon USING (true);
CREATE POLICY "anon_insert_return_requests" ON return_requests FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "anon_read_return_photos" ON return_photos FOR SELECT TO anon USING (true);
CREATE POLICY "anon_insert_return_photos" ON return_photos FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "anon_read_return_timeline" ON return_timeline FOR SELECT TO anon USING (true);
CREATE POLICY "anon_insert_return_timeline" ON return_timeline FOR INSERT TO anon WITH CHECK (true);

-- Authenticated policies (dashboard access)
CREATE POLICY "auth_all_stores" ON stores FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all_products" ON products FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all_return_requests" ON return_requests FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all_return_photos" ON return_photos FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all_return_timeline" ON return_timeline FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Allow anon to update return_requests (for status updates via token)
CREATE POLICY "anon_update_return_requests" ON return_requests FOR UPDATE TO anon USING (true) WITH CHECK (true);
CREATE POLICY "anon_update_return_timeline" ON return_timeline FOR UPDATE TO anon USING (true) WITH CHECK (true);

-- Storage bucket for return photos (run separately if needed)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('return-photos', 'return-photos', true) ON CONFLICT DO NOTHING;
-- CREATE POLICY "anon_upload_photos" ON storage.objects FOR INSERT TO anon WITH CHECK (bucket_id = 'return-photos');
-- CREATE POLICY "anon_read_photos" ON storage.objects FOR SELECT TO anon USING (bucket_id = 'return-photos');
