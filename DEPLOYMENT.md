# Saloon Platform — Deployment Guide

## Overview
This platform has two apps sharing one Supabase backend:
- **saloon-customer-app** — Customer-facing app (browse salons, book appointments, chat)
- **saloon-manager-app** — Salon owner / freelancer app (manage bookings, staff, inventory)

---

## Step 1: Supabase Project Setup

### 1.1 Create Project
1. Go to [supabase.com](https://supabase.com) and sign in
2. Click **New project**, choose a name (e.g. "saloon"), select your region (preferably India/Singapore for lower latency)
3. Set a strong database password and save it

### 1.2 Run the Schema
1. In your Supabase project, go to **SQL Editor** → **New query**
2. Paste the entire contents of `saloon-api/schema.sql`
3. Click **Run** — this creates all 14 tables with RLS policies, triggers, and Realtime subscriptions

### 1.3 Seed Demo Data (Optional)
1. Open `saloon-api/seed.sql`
2. Create 5 demo salon owner accounts via **Authentication → Users → Invite user** (or via the app's Register flow)
3. Replace `OWNER_UUID_1` through `OWNER_UUID_5` in `seed.sql` with the real UUIDs of those users
4. Run the modified `seed.sql` in the SQL Editor

### 1.4 Get Your Credentials
In **Settings → API**:
- Copy **Project URL** (e.g. `https://abcxyz.supabase.co`)
- Copy **anon/public** key

---

## Step 2: Configure Both Apps

### 2.1 Create `.env` files

In `saloon-customer-app/`:
```bash
cp .env.example .env
```
Edit `.env`:
```
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

In `saloon-manager-app/`:
```bash
cp .env.example .env
```
Edit `.env` with the same values.

---

## Step 3: Local Development

### Prerequisites
- Node.js 18+
- npm or yarn
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (for quick testing) OR Android Studio / Xcode

### Customer App
```bash
cd saloon-customer-app
npm install
npm start
```
Scan the QR code in Expo Go, or press `a` for Android emulator / `i` for iOS simulator.

### Manager App
```bash
cd saloon-manager-app
npm install
npm start
```

---

## Step 4: First-time App Flow

### Customer App
1. Register with a new email + password
2. Complete onboarding (name, city, service preferences)
3. Browse salons on the Home tab
4. Book an appointment — it will appear in the manager app in real time

### Manager App
1. Register with a new email + password (choose "Salon Owner" or "Freelancer")
2. Complete onboarding (salon name, type, services, hours)
3. A salon record is created in Supabase automatically
4. Incoming bookings appear on the Dashboard in real time

---

## Step 5: Building for Production

### 5.1 Install EAS CLI
```bash
npm install -g eas-cli
eas login
```

### 5.2 Configure EAS
In each app directory, run:
```bash
eas build:configure
```
This creates `eas.json`.

Add your env vars to `eas.json` under the build profile:
```json
{
  "build": {
    "production": {
      "env": {
        "EXPO_PUBLIC_SUPABASE_URL": "https://your-project-id.supabase.co",
        "EXPO_PUBLIC_SUPABASE_ANON_KEY": "your-anon-key"
      }
    }
  }
}
```

### 5.3 Build APK (Android)

**Customer App:**
```bash
cd saloon-customer-app
eas build --platform android --profile production
```

**Manager App:**
```bash
cd saloon-manager-app
eas build --platform android --profile production
```

EAS will provide a download link for the `.apk` / `.aab` file.

### 5.4 Build for iOS
```bash
eas build --platform ios --profile production
```
Requires an Apple Developer account ($99/year).

---

## Step 6: Google Play Store Submission

1. Create a Google Play Developer account at [play.google.com/apps/publish](https://play.google.com/apps/publish) ($25 one-time fee)
2. Create two apps: "Salon" and "Salon Business"
3. For each app:
   - Upload the `.aab` (Android App Bundle) from EAS
   - Fill in store listing (description, screenshots, category)
   - Set content rating
   - Submit for review (typically 2–7 days)

---

## Step 7: Supabase Production Checklist

### Authentication
- In **Authentication → Settings**:
  - Set **Site URL** to your app's deep link scheme (e.g. `saloon://`)
  - Add redirect URLs: `saloon://`, `saloon-business://`
  - Disable **Email confirmation** for faster onboarding (or configure SMTP)

### Row Level Security
All tables have RLS enabled. Verify policies are correct:
```sql
-- Check RLS is enabled on all tables
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';
```

### Realtime
Bookings and messages use Supabase Realtime. Verify tables are in the publication:
```sql
SELECT * FROM pg_publication_tables WHERE pubname = 'supabase_realtime';
```
You should see: `bookings`, `home_bookings`, `messages`.

### Backups
Enable **Point in Time Recovery** in Settings → Database for production.

### Connection Pooling
For production with many concurrent users, enable **PgBouncer** in Settings → Database.

---

## Step 8: Storage (for Profile/Salon Images)

If you want users to upload salon photos:
1. In Supabase → **Storage**, create buckets: `salon-covers`, `profile-photos`
2. Set bucket policies (public read, authenticated write)
3. Add upload functionality to the onboarding and edit-business screens

---

## Environment Variables Reference

| Variable | Description |
|----------|-------------|
| `EXPO_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase public anon key (safe to expose in apps) |

---

## Troubleshooting

**"Salon not found" on detail screen**  
→ Ensure seed.sql was run and salon records exist in Supabase. Check the `salons` table in Supabase Table Editor.

**Bookings not syncing**  
→ Verify Realtime is enabled: check `saloon-api/schema.sql` lines with `ALTER PUBLICATION supabase_realtime`.

**Auth not redirecting after login**  
→ Both apps set `detectSessionInUrl: false` in Supabase client (correct for React Native). The `_layout.tsx` auth listener handles routing.

**"Row violates RLS policy" error**  
→ The user's JWT is being used for the wrong table. Check the RLS policy for that table in the SQL Editor.

**Build fails with "env variable not found"**  
→ Make sure `.env` file exists in the app directory with `EXPO_PUBLIC_` prefix on variable names. Expo only exposes env vars with this prefix to client code.
