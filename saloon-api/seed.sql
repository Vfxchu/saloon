-- ============================================================
-- SALOON PLATFORM - SEED DATA
-- Run AFTER schema.sql and AFTER creating at least one owner account.
-- Replace the owner_id UUIDs with actual owner IDs from your Supabase auth.users table.
-- ============================================================

-- ─── Instructions ─────────────────────────────────────────
-- 1. Create owner accounts via the Manager App (or Supabase Auth dashboard)
-- 2. Get the UUID from auth.users for each owner
-- 3. Replace 'OWNER_UUID_1' through 'OWNER_UUID_5' below with real UUIDs
-- 4. Run this script in Supabase SQL Editor

-- For a quick demo with a single test owner, you can use one UUID for all 5 salons.

-- ─── Test Owner (create this in Supabase Auth first) ───────
-- Email: owner@saloon.test  Password: Test@12345  Role: owner

-- ─── Salons ────────────────────────────────────────────────
INSERT INTO public.salons (id, owner_id, name, address, area, city, lat, lng, phone,
  rating, review_count, price_tier, gender, tags, amenities, about,
  open_now, closing_time, cover_image_url, gallery_urls, salon_type, is_active)
VALUES
  ('11111111-1111-1111-1111-111111111111',
   'OWNER_UUID_1',
   'Blade & Co.',
   '14, Linking Road, Bandra West', 'Bandra', 'Mumbai',
   19.054, 72.842, '+91 98765 43210',
   4.6, 328, '₹₹', 'male',
   ARRAY['Haircut','Beard','Facial'],
   ARRAY['WiFi','AC','Parking'],
   'Blade & Co. is Mumbai''s premier grooming studio for modern men. We specialize in classic cuts, hot towel shaves, and beard styling.',
   true, '9 PM',
   'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800',
   ARRAY['https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800',
         'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=800'],
   'mens', true),

  ('22222222-2222-2222-2222-222222222222',
   'OWNER_UUID_2',
   'The Glamour Studio',
   'Block C, Connaught Place', 'Connaught Place', 'Delhi',
   28.632, 77.219, '+91 87654 32109',
   4.8, 512, '₹₹₹', 'female',
   ARRAY['Bridal','Hair Color','Facial'],
   ARRAY['WiFi','AC','Valet'],
   'Delhi''s most sought-after destination for bridal and luxury hair services. Internationally trained stylists.',
   true, '10 PM',
   'https://images.unsplash.com/photo-1560066984-138daaa0698d?w=800',
   ARRAY['https://images.unsplash.com/photo-1560066984-138daaa0698d?w=800',
         'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800'],
   'womens', true),

  ('33333333-3333-3333-3333-333333333333',
   'OWNER_UUID_3',
   'Urban Cuts',
   '27, Indiranagar 100ft Road', 'Indiranagar', 'Bangalore',
   12.978, 77.641, '+91 76543 21098',
   4.4, 189, '₹', 'unisex',
   ARRAY['Haircut','Beard','Spa'],
   ARRAY['WiFi','AC'],
   'Bangalore''s go-to neighbourhood salon for quick, quality grooming without the premium price tag.',
   false, '8 PM',
   'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=800',
   ARRAY['https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=800'],
   'unisex', true),

  ('44444444-4444-4444-4444-444444444444',
   'OWNER_UUID_4',
   'Pearl Beauty Lounge',
   '45, Anna Nagar', 'Anna Nagar', 'Chennai',
   13.085, 80.209, '+91 65432 10987',
   4.7, 267, '₹₹', 'female',
   ARRAY['Bridal','Hair Spa','Nails'],
   ARRAY['WiFi','AC','Parking'],
   'Chennai''s favourite destination for comprehensive beauty treatments. Specialising in bridal packages and nail art.',
   true, '9:30 PM',
   'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800',
   ARRAY['https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800'],
   'womens', true),

  ('55555555-5555-5555-5555-555555555555',
   'OWNER_UUID_5',
   'The Grooming Lounge',
   '8, Jubilee Hills', 'Jubilee Hills', 'Hyderabad',
   17.433, 78.408, '+91 54321 09876',
   4.5, 143, '₹₹', 'male',
   ARRAY['Haircut','Beard','Head Massage'],
   ARRAY['WiFi','AC'],
   'Hyderabad''s premium men''s grooming destination. Classic barbering with modern techniques.',
   true, '10 PM',
   'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800',
   ARRAY['https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800'],
   'mens', true);

-- ─── Staff ─────────────────────────────────────────────────
INSERT INTO public.staff (salon_id, name, role, rating, experience) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Rahul Kumar', 'Senior Stylist', 4.8, '7 years'),
  ('11111111-1111-1111-1111-111111111111', 'Amit Shah', 'Beard Specialist', 4.6, '5 years'),
  ('11111111-1111-1111-1111-111111111111', 'Vijay Nair', 'Colorist', 4.5, '4 years'),
  ('22222222-2222-2222-2222-222222222222', 'Priya Sharma', 'Bridal Specialist', 4.9, '10 years'),
  ('22222222-2222-2222-2222-222222222222', 'Neha Gupta', 'Hair Colorist', 4.7, '8 years'),
  ('33333333-3333-3333-3333-333333333333', 'Karthik B', 'Senior Stylist', 4.5, '6 years'),
  ('33333333-3333-3333-3333-333333333333', 'Divya R', 'Skin Therapist', 4.3, '4 years'),
  ('44444444-4444-4444-4444-444444444444', 'Meena Krishnan', 'Senior Beautician', 4.8, '9 years'),
  ('44444444-4444-4444-4444-444444444444', 'Lakshmi V', 'Nail Artist', 4.7, '5 years'),
  ('55555555-5555-5555-5555-555555555555', 'Srikant Rao', 'Master Barber', 4.6, '8 years');

-- ─── Services ──────────────────────────────────────────────
INSERT INTO public.services (salon_id, name, category, price, duration, description) VALUES
  -- Blade & Co.
  ('11111111-1111-1111-1111-111111111111', 'Haircut', 'Hair', 299, 30, 'Precision cut tailored to your face shape'),
  ('11111111-1111-1111-1111-111111111111', 'Beard Trim & Shape', 'Beard', 199, 20, 'Expert beard grooming and shaping'),
  ('11111111-1111-1111-1111-111111111111', 'Hot Towel Shave', 'Beard', 349, 40, 'Classic hot towel shave with premium products'),
  ('11111111-1111-1111-1111-111111111111', 'Facial', 'Skin', 499, 60, 'Deep cleansing facial for men'),
  ('11111111-1111-1111-1111-111111111111', 'Hair Color', 'Hair', 799, 90, 'Full color treatment with ammonia-free products'),
  ('11111111-1111-1111-1111-111111111111', 'Head Massage', 'Wellness', 249, 30, 'Relaxing scalp and neck massage'),
  -- The Glamour Studio
  ('22222222-2222-2222-2222-222222222222', 'Haircut & Blowdry', 'Hair', 599, 60, 'Precision cut with expert blowdry finish'),
  ('22222222-2222-2222-2222-222222222222', 'Highlights', 'Hair', 1499, 120, 'Balayage or foil highlights'),
  ('22222222-2222-2222-2222-222222222222', 'Bridal Makeup', 'Makeup', 4999, 180, 'Full bridal makeup with trial'),
  ('22222222-2222-2222-2222-222222222222', 'Facial', 'Skin', 899, 60, 'Luxury anti-aging facial'),
  ('22222222-2222-2222-2222-222222222222', 'Manicure & Pedicure', 'Nails', 699, 60, 'Classic mani-pedi with gel finish'),
  ('22222222-2222-2222-2222-222222222222', 'Keratin Treatment', 'Hair', 2999, 180, 'Smoothing keratin treatment'),
  -- Urban Cuts
  ('33333333-3333-3333-3333-333333333333', 'Haircut', 'Hair', 199, 25, 'Clean, precise haircut'),
  ('33333333-3333-3333-3333-333333333333', 'Beard Trim', 'Beard', 99, 15, 'Quick beard shaping'),
  ('33333333-3333-3333-3333-333333333333', 'Facial', 'Skin', 299, 45, 'Basic cleansing facial'),
  ('33333333-3333-3333-3333-333333333333', 'Spa', 'Wellness', 499, 60, 'Relaxing full-body spa'),
  -- Pearl Beauty Lounge
  ('44444444-4444-4444-4444-444444444444', 'Hair Spa', 'Hair', 599, 90, 'Deep conditioning hair spa'),
  ('44444444-4444-4444-4444-444444444444', 'Nail Art', 'Nails', 399, 45, 'Custom nail art design'),
  ('44444444-4444-4444-4444-444444444444', 'Threading', 'Skin', 50, 15, 'Eyebrow and upper lip threading'),
  ('44444444-4444-4444-4444-444444444444', 'Waxing', 'Skin', 299, 45, 'Full leg waxing'),
  -- The Grooming Lounge
  ('55555555-5555-5555-5555-555555555555', 'Classic Cut', 'Hair', 349, 35, 'Traditional scissors cut'),
  ('55555555-5555-5555-5555-555555555555', 'Beard Styling', 'Beard', 249, 25, 'Full beard styling and grooming'),
  ('55555555-5555-5555-5555-555555555555', 'Head Massage', 'Wellness', 199, 20, 'Oil head massage');

-- ─── Home Providers ────────────────────────────────────────
INSERT INTO public.home_providers (id, owner_id, name, category, base_price, rating, review_count,
  location, city, bio, availability_days, travel_radius, is_active)
VALUES
  ('a1111111-0000-0000-0000-000000000001', 'OWNER_UUID_1',
   'Arjun Kumar', 'barber', 299, 4.7, 124,
   'Koramangala, Bangalore', 'Bangalore',
   'Personal barber with 8 years experience. Specialises in fades and classic cuts.',
   ARRAY['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'], 8, true),

  ('a1111111-0000-0000-0000-000000000002', 'OWNER_UUID_2',
   'Fatima Sheikh', 'mehndi', 599, 4.9, 312,
   'Bandra, Mumbai', 'Mumbai',
   'Professional mehndi artist specialising in bridal and festive designs.',
   ARRAY['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'], 15, true),

  ('a1111111-0000-0000-0000-000000000003', 'OWNER_UUID_3',
   'Preethi Nair', 'bridal', 4999, 4.8, 98,
   'Adyar, Chennai', 'Chennai',
   'Certified bridal makeup artist. Trained in Mumbai and London. 200+ brides.',
   ARRAY['Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'], 20, true),

  ('a1111111-0000-0000-0000-000000000004', 'OWNER_UUID_4',
   'Sunita Rao', 'party_makeup', 1499, 4.6, 201,
   'Jubilee Hills, Hyderabad', 'Hyderabad',
   'Party and event makeup specialist. Quick, glamorous looks for all occasions.',
   ARRAY['Monday','Wednesday','Friday','Saturday','Sunday'], 12, true),

  ('a1111111-0000-0000-0000-000000000005', 'OWNER_UUID_5',
   'Kavita Menon', 'hair_styling', 799, 4.5, 87,
   'Indiranagar, Bangalore', 'Bangalore',
   'Expert hair stylist for weddings, events, and everyday glam.',
   ARRAY['Monday','Tuesday','Thursday','Friday','Saturday'], 10, true),

  ('a1111111-0000-0000-0000-000000000006', 'OWNER_UUID_1',
   'Rekha Pillai', 'spa', 1299, 4.8, 156,
   'Andheri, Mumbai', 'Mumbai',
   'Certified spa therapist. Swedish massage, deep tissue, aromatherapy.',
   ARRAY['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'], 8, true),

  ('a1111111-0000-0000-0000-000000000002', 'OWNER_UUID_2',
   'Tanisha Verma', 'pre_bridal', 8999, 4.9, 45,
   'Greater Kailash, Delhi', 'Delhi',
   'Complete pre-bridal package specialist. Skin prep, glow facials, and trials.',
   ARRAY['Wednesday','Thursday','Friday','Saturday','Sunday'], 15, true);

-- ─── Home Packages ─────────────────────────────────────────
INSERT INTO public.home_packages (provider_id, name, price, duration, description) VALUES
  ('a1111111-0000-0000-0000-000000000001', 'Haircut', 299, 30, 'Classic haircut at your home'),
  ('a1111111-0000-0000-0000-000000000001', 'Haircut + Beard', 449, 45, 'Complete grooming package'),
  ('a1111111-0000-0000-0000-000000000001', 'Head Massage + Haircut', 549, 60, 'Relaxation + fresh cut'),

  ('a1111111-0000-0000-0000-000000000002', 'Simple Mehndi', 599, 60, 'Simple patterns for hands'),
  ('a1111111-0000-0000-0000-000000000002', 'Bridal Mehndi', 2499, 180, 'Full bridal mehndi for hands and feet'),
  ('a1111111-0000-0000-0000-000000000002', 'Arabic Mehndi', 999, 90, 'Modern Arabic designs'),

  ('a1111111-0000-0000-0000-000000000003', 'Bridal Makeup', 4999, 180, 'Complete bridal look'),
  ('a1111111-0000-0000-0000-000000000003', 'Bridal Makeup + Hair', 6999, 240, 'Makeup + bridal hair styling'),

  ('a1111111-0000-0000-0000-000000000004', 'Party Makeup', 1499, 60, 'Glam look for events'),
  ('a1111111-0000-0000-0000-000000000004', 'Engagement Makeup', 2499, 90, 'Natural dewy look'),

  ('a1111111-0000-0000-0000-000000000005', 'Blow Dry', 799, 45, 'Professional blow dry'),
  ('a1111111-0000-0000-0000-000000000005', 'Hair Styling', 1199, 60, 'Full styling for events'),

  ('a1111111-0000-0000-0000-000000000006', 'Swedish Massage', 1299, 60, 'Relaxation massage'),
  ('a1111111-0000-0000-0000-000000000006', 'Deep Tissue', 1599, 75, 'Therapeutic massage'),

  ('a1111111-0000-0000-0000-000000000007', 'Pre-Bridal Basic', 4999, 120, 'Facial + cleanup + waxing'),
  ('a1111111-0000-0000-0000-000000000007', 'Pre-Bridal Premium', 8999, 240, 'Complete 4-session package');
