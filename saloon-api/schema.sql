-- ============================================================
-- SALOON PLATFORM - COMPLETE SUPABASE SCHEMA
-- Run this in Supabase SQL Editor (Settings → SQL Editor → New Query)
-- ============================================================

-- ─── Extensions ────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── User Profiles (extends Supabase Auth) ─────────────────
CREATE TABLE public.user_profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role        TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'owner', 'freelancer')),
  name        TEXT,
  phone       TEXT,
  gender      TEXT,
  language    TEXT DEFAULT 'en',
  city        TEXT,
  service_preferences TEXT[] DEFAULT '{}',
  visit_frequency TEXT,
  notifications_enabled BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON public.user_profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile"
  ON public.user_profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile"
  ON public.user_profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- ─── Salons ────────────────────────────────────────────────
CREATE TABLE public.salons (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id          UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name              TEXT NOT NULL,
  address           TEXT,
  area              TEXT,
  city              TEXT,
  lat               DOUBLE PRECISION,
  lng               DOUBLE PRECISION,
  phone             TEXT,
  rating            DECIMAL(3,2) DEFAULT 0,
  review_count      INTEGER DEFAULT 0,
  price_tier        TEXT DEFAULT '₹₹',
  gender            TEXT DEFAULT 'unisex' CHECK (gender IN ('male', 'female', 'unisex')),
  tags              TEXT[] DEFAULT '{}',
  amenities         TEXT[] DEFAULT '{}',
  cover_image_url   TEXT,
  gallery_urls      TEXT[] DEFAULT '{}',
  about             TEXT,
  open_now          BOOLEAN DEFAULT true,
  closing_time      TEXT DEFAULT '9 PM',
  slot_duration     INTEGER DEFAULT 30,
  parallel_capacity INTEGER DEFAULT 2,
  break_duration    INTEGER DEFAULT 0,
  bio               TEXT,
  is_online         BOOLEAN DEFAULT true,
  is_active         BOOLEAN DEFAULT true,
  hours             JSONB DEFAULT '{}',
  total_staff       INTEGER DEFAULT 1,
  salon_type        TEXT DEFAULT 'unisex' CHECK (salon_type IN ('mens', 'womens', 'unisex')),
  notification_count INTEGER DEFAULT 0,
  travel_radius     INTEGER DEFAULT 10,
  created_at        TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.salons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active salons"
  ON public.salons FOR SELECT USING (is_active = true);
CREATE POLICY "Owners can insert their salon"
  ON public.salons FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owners can update their salon"
  ON public.salons FOR UPDATE USING (auth.uid() = owner_id);

-- ─── Staff / Stylists ──────────────────────────────────────
CREATE TABLE public.staff (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  salon_id        UUID REFERENCES public.salons(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  role            TEXT,
  rating          DECIMAL(3,2) DEFAULT 0,
  experience      TEXT,
  phone           TEXT,
  specializations TEXT[] DEFAULT '{}',
  joined_date     DATE,
  is_active       BOOLEAN DEFAULT true,
  photo_url       TEXT,
  created_at      TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read staff"
  ON public.staff FOR SELECT USING (true);
CREATE POLICY "Owners can manage their staff"
  ON public.staff FOR ALL USING (
    salon_id IN (SELECT id FROM public.salons WHERE owner_id = auth.uid())
  );

-- ─── Services ──────────────────────────────────────────────
CREATE TABLE public.services (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  salon_id    UUID REFERENCES public.salons(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  category    TEXT,
  price       INTEGER NOT NULL DEFAULT 0,
  duration    INTEGER NOT NULL DEFAULT 30,
  description TEXT,
  is_active   BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active services"
  ON public.services FOR SELECT USING (is_active = true);
CREATE POLICY "Owners can manage their services"
  ON public.services FOR ALL USING (
    salon_id IN (SELECT id FROM public.salons WHERE owner_id = auth.uid())
  );

-- ─── Home Service Providers ────────────────────────────────
CREATE TABLE public.home_providers (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id        UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  category        TEXT,
  base_price      INTEGER DEFAULT 0,
  rating          DECIMAL(3,2) DEFAULT 0,
  review_count    INTEGER DEFAULT 0,
  location        TEXT,
  city            TEXT,
  photo_url       TEXT,
  bio             TEXT,
  availability_days TEXT[] DEFAULT '{}',
  travel_radius   INTEGER DEFAULT 10,
  is_active       BOOLEAN DEFAULT true,
  created_at      TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.home_providers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active home providers"
  ON public.home_providers FOR SELECT USING (is_active = true);
CREATE POLICY "Owners can manage their provider profile"
  ON public.home_providers FOR ALL USING (auth.uid() = owner_id);

-- ─── Home Service Packages ─────────────────────────────────
CREATE TABLE public.home_packages (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID REFERENCES public.home_providers(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  price       INTEGER NOT NULL DEFAULT 0,
  duration    INTEGER NOT NULL DEFAULT 60,
  description TEXT,
  is_active   BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.home_packages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active packages"
  ON public.home_packages FOR SELECT USING (is_active = true);
CREATE POLICY "Providers can manage their packages"
  ON public.home_packages FOR ALL USING (
    provider_id IN (SELECT id FROM public.home_providers WHERE owner_id = auth.uid())
  );

-- ─── Bookings (Salon) ──────────────────────────────────────
CREATE TABLE public.bookings (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code    TEXT UNIQUE DEFAULT upper(substr(md5(gen_random_uuid()::text), 1, 8)),
  customer_id     UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  salon_id        UUID REFERENCES public.salons(id) ON DELETE CASCADE,
  stylist_id      UUID REFERENCES public.staff(id) ON DELETE SET NULL,
  customer_name   TEXT,
  customer_phone  TEXT,
  date            DATE NOT NULL,
  start_time      TEXT NOT NULL,
  end_time        TEXT,
  duration        INTEGER DEFAULT 30,
  services        JSONB DEFAULT '[]',
  total_price     INTEGER DEFAULT 0,
  status          TEXT DEFAULT 'upcoming' CHECK (status IN (
                    'upcoming','confirmed','in_progress','completed','cancelled','no_show','walk_in'
                  )),
  notes           TEXT DEFAULT '',
  type            TEXT DEFAULT 'salon' CHECK (type IN ('salon', 'home')),
  address         TEXT,
  created_at      TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers can read own bookings"
  ON public.bookings FOR SELECT
  USING (auth.uid() = customer_id);
CREATE POLICY "Customers can create bookings"
  ON public.bookings FOR INSERT
  WITH CHECK (auth.uid() = customer_id);
CREATE POLICY "Customers can cancel own bookings"
  ON public.bookings FOR UPDATE
  USING (auth.uid() = customer_id AND status IN ('upcoming','confirmed'));
CREATE POLICY "Owners can read bookings for their salon"
  ON public.bookings FOR SELECT
  USING (salon_id IN (SELECT id FROM public.salons WHERE owner_id = auth.uid()));
CREATE POLICY "Owners can update booking status"
  ON public.bookings FOR UPDATE
  USING (salon_id IN (SELECT id FROM public.salons WHERE owner_id = auth.uid()));
CREATE POLICY "Owners can insert walk-in bookings"
  ON public.bookings FOR INSERT
  WITH CHECK (
    salon_id IN (SELECT id FROM public.salons WHERE owner_id = auth.uid())
    AND status = 'walk_in'
  );

-- ─── Home Bookings ─────────────────────────────────────────
CREATE TABLE public.home_bookings (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code   TEXT UNIQUE DEFAULT upper(substr(md5(gen_random_uuid()::text), 1, 8)),
  customer_id    UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  provider_id    UUID REFERENCES public.home_providers(id) ON DELETE CASCADE,
  date           DATE NOT NULL,
  time           TEXT NOT NULL,
  address        TEXT NOT NULL,
  services       JSONB DEFAULT '[]',
  total_price    INTEGER DEFAULT 0,
  total_duration INTEGER DEFAULT 0,
  status         TEXT DEFAULT 'upcoming' CHECK (status IN ('upcoming','confirmed','completed','cancelled')),
  notes          TEXT DEFAULT '',
  created_at     TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.home_bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers can read own home bookings"
  ON public.home_bookings FOR SELECT USING (auth.uid() = customer_id);
CREATE POLICY "Customers can create home bookings"
  ON public.home_bookings FOR INSERT WITH CHECK (auth.uid() = customer_id);
CREATE POLICY "Customers can cancel own home bookings"
  ON public.home_bookings FOR UPDATE USING (auth.uid() = customer_id);
CREATE POLICY "Providers can read their home bookings"
  ON public.home_bookings FOR SELECT USING (
    provider_id IN (SELECT id FROM public.home_providers WHERE owner_id = auth.uid())
  );
CREATE POLICY "Providers can update home booking status"
  ON public.home_bookings FOR UPDATE USING (
    provider_id IN (SELECT id FROM public.home_providers WHERE owner_id = auth.uid())
  );

-- ─── Reviews ───────────────────────────────────────────────
CREATE TABLE public.reviews (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id   UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  entity_id     UUID NOT NULL,
  entity_type   TEXT CHECK (entity_type IN ('salon', 'provider')),
  rating        INTEGER CHECK (rating BETWEEN 1 AND 5),
  text          TEXT,
  reviewer_name TEXT,
  gender_label  TEXT,
  created_at    TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read reviews"
  ON public.reviews FOR SELECT USING (true);
CREATE POLICY "Authenticated users can write reviews"
  ON public.reviews FOR INSERT WITH CHECK (auth.uid() = customer_id);

-- ─── Chat Messages ─────────────────────────────────────────
CREATE TABLE public.messages (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id TEXT NOT NULL,
  sender_id       UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  sender_type     TEXT CHECK (sender_type IN ('customer', 'owner')),
  text            TEXT NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT now(),
  read_at         TIMESTAMPTZ
);
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Conversation participants can read messages"
  ON public.messages FOR SELECT
  USING (
    -- customer can read if their id is in the conversation_id
    conversation_id LIKE '%_' || auth.uid()::text
    OR
    -- owner can read if their salon is in the conversation_id
    EXISTS (
      SELECT 1 FROM public.salons
      WHERE owner_id = auth.uid()
        AND conversation_id LIKE 'salon_' || id::text || '_%'
    )
    OR
    -- provider can read
    EXISTS (
      SELECT 1 FROM public.home_providers
      WHERE owner_id = auth.uid()
        AND conversation_id LIKE 'provider_' || id::text || '_%'
    )
    OR sender_id = auth.uid()
  );
CREATE POLICY "Authenticated users can send messages"
  ON public.messages FOR INSERT WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "Users can mark their messages read"
  ON public.messages FOR UPDATE USING (auth.uid() = sender_id);

-- ─── Favorites ─────────────────────────────────────────────
CREATE TABLE public.favorites (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  entity_id   UUID NOT NULL,
  entity_type TEXT CHECK (entity_type IN ('salon', 'provider')),
  created_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE(customer_id, entity_id, entity_type)
);
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers manage their own favorites"
  ON public.favorites FOR ALL USING (auth.uid() = customer_id);

-- ─── Saved Hairstyles ──────────────────────────────────────
CREATE TABLE public.saved_hairstyles (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  style_name  TEXT,
  description TEXT,
  uri         TEXT,
  created_at  TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.saved_hairstyles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers manage their own hairstyles"
  ON public.saved_hairstyles FOR ALL USING (auth.uid() = customer_id);

-- ─── Products (Salon Inventory) ────────────────────────────
CREATE TABLE public.products (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  salon_id            UUID REFERENCES public.salons(id) ON DELETE CASCADE,
  name                TEXT NOT NULL,
  category            TEXT,
  brand               TEXT,
  stock               INTEGER DEFAULT 0,
  low_stock_threshold INTEGER DEFAULT 5,
  unit_price          INTEGER DEFAULT 0,
  cost_price          INTEGER DEFAULT 0,
  unit                TEXT DEFAULT 'piece',
  created_at          TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners can manage their products"
  ON public.products FOR ALL USING (
    salon_id IN (SELECT id FROM public.salons WHERE owner_id = auth.uid())
  );

-- ─── Employee Leaves ───────────────────────────────────────
CREATE TABLE public.leaves (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES public.staff(id) ON DELETE CASCADE,
  start_date  DATE NOT NULL,
  end_date    DATE NOT NULL,
  reason      TEXT,
  status      TEXT DEFAULT 'pending' CHECK (status IN ('approved', 'pending', 'rejected')),
  created_at  TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.leaves ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners can manage their employees leaves"
  ON public.leaves FOR ALL USING (
    employee_id IN (
      SELECT id FROM public.staff
      WHERE salon_id IN (SELECT id FROM public.salons WHERE owner_id = auth.uid())
    )
  );

-- ─── Realtime Subscriptions ────────────────────────────────
-- Enable realtime for tables that need live updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.home_bookings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;

-- ─── Helper Function: Create profile on signup ─────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.user_profiles (id, role, name, phone)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'role', 'customer'),
    COALESCE(new.raw_user_meta_data->>'name', ''),
    COALESCE(new.raw_user_meta_data->>'phone', '')
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ─── Helper Function: Update salon rating ──────────────────
CREATE OR REPLACE FUNCTION public.update_salon_rating()
RETURNS trigger AS $$
BEGIN
  IF NEW.entity_type = 'salon' THEN
    UPDATE public.salons SET
      rating = (
        SELECT ROUND(AVG(rating)::NUMERIC, 2)
        FROM public.reviews
        WHERE entity_id = NEW.entity_id AND entity_type = 'salon'
      ),
      review_count = (
        SELECT COUNT(*) FROM public.reviews
        WHERE entity_id = NEW.entity_id AND entity_type = 'salon'
      )
    WHERE id = NEW.entity_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_review_added
  AFTER INSERT ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_salon_rating();
