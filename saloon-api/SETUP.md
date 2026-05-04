# Saloon API — Supabase Setup

This folder contains the database schema and seed data for the Saloon platform.

## Files

| File | Purpose |
|------|---------|
| `schema.sql` | Creates all tables, RLS policies, indexes, triggers, and Realtime subscriptions |
| `seed.sql` | Inserts demo salons, services, staff, and home providers |

## Quick Start

### 1. Run the Schema

1. Open your Supabase project
2. Go to **SQL Editor** → **New query**
3. Paste the full contents of `schema.sql`
4. Click **Run**

This creates:
- `user_profiles` — extends auth.users with role/preferences
- `salons` — salon business profiles
- `staff` — stylists/employees per salon
- `services` — menu items per salon
- `home_providers` — home service professionals
- `home_packages` — home service packages
- `bookings` — salon appointments
- `home_bookings` — home service appointments
- `reviews` — customer ratings
- `messages` — chat messages (Realtime enabled)
- `favorites` — customer saved salons/providers
- `saved_hairstyles` — AI hairstyle saves
- `products` — salon inventory
- `leaves` — staff leave records

### 2. Run the Seed (Optional)

The seed creates 5 demo salons and 7 home service providers for testing.

1. Create 5 demo salon owner accounts via your app's Register screen (choose "Salon Owner")
2. Copy their UUIDs from **Authentication → Users** in Supabase Dashboard
3. Replace `OWNER_UUID_1` through `OWNER_UUID_5` in `seed.sql` with real UUIDs
4. Run the modified `seed.sql` in the SQL Editor

### 3. Enable Email Auth

In **Authentication → Settings**:
- Disable email confirmation for development (or configure SMTP for production)
- Set redirect URL to `saloon://` and `saloon-business://`

## Architecture Notes

- Both mobile apps connect **directly** to Supabase (no intermediate API server)
- Row Level Security (RLS) is enabled on all tables — users can only access their own data
- Realtime is enabled on `bookings`, `home_bookings`, and `messages`
- The `handle_new_user` trigger automatically creates a `user_profiles` row on signup
- The `update_salon_rating` trigger recalculates salon ratings when reviews are added

## Conversation IDs

Chat uses the format `salon_{salonId}_{customerId}` for conversation IDs.
This allows RLS policies to determine participants without a separate join table.
