# Hosting & Deployment Guide — Saloon Platform

## How Mobile Apps Work (vs Websites)

A website lives on a server — users visit a URL and the server sends HTML.  
A mobile app is **installed on the user's phone** — there is no "hosting" for the app itself.  
What you distribute is an installable file (`.apk` for Android, `.ipa` for iOS).

Your platform has two separate parts:

```
┌─────────────────────┐         ┌──────────────────────────┐
│   Mobile App        │  HTTPS  │   Supabase (Cloud)       │
│  (on user's phone)  │◄───────►│  - PostgreSQL database   │
│  saloon-customer-app│         │  - Auth                  │
│  saloon-manager-app │         │  - Realtime WebSockets   │
└─────────────────────┘         └──────────────────────────┘
         ↑
   Installed from
   Play Store / APK file
```

- The **app** lives on the phone
- **Supabase** lives in the cloud
- The app calls Supabase over the internet (needs data connection)

---

## Part 1 — Where Does Supabase Live?

Supabase is already hosted for you at `https://your-project.supabase.co`.  
You do not manage any servers. You just:

1. Go to [supabase.com](https://supabase.com) → create a project
2. Run `saloon-api/schema.sql` in the SQL Editor
3. Copy your Project URL + anon key into `.env` files

The database, auth, realtime, and storage all run in Supabase's cloud infrastructure (built on AWS). You pay Supabase — the free tier handles thousands of users.

---

## Part 2 — How the App Connects to Supabase

The app uses `@supabase/supabase-js` — a client library that makes HTTPS calls to your Supabase URL. This runs on the phone, just like how Swiggy's app calls Swiggy's servers.

```ts
// lib/supabase.ts (in both apps)
const supabase = createClient(
  "https://abcxyz.supabase.co",   // your Supabase URL (from .env)
  "eyJ..."                         // your anon key (from .env)
)
```

Every call like `supabase.from("bookings").select("*")` goes over the internet to Supabase.  
The phone needs an internet connection.

The **anon key is safe to ship** in a mobile app because Row Level Security (RLS) policies enforce what each authenticated user can access.

---

## Part 3 — Distribution Options

### Option A — Development / Testing (Use Right Now)

Use **Expo Go** — a free app on the Play Store. Testers install Expo Go, scan a QR code from your terminal, and the app opens instantly. No APK needed.

```bash
# Customer app
cd saloon-customer-app
npm install
npx expo start        # shows a QR code → scan with Expo Go

# Manager app
cd saloon-manager-app
npm install
npx expo start
```

**Limitation:** Only works while your dev machine is running. Not for end users.

---

### Option B — Share APK Directly (Beta / Friends)

Build a standalone `.apk` file using **EAS Build** (Expo's cloud build service). Share the download link via WhatsApp, email, or Google Drive. Anyone can install it directly on Android.

```bash
npm install -g eas-cli
eas login                  # free Expo account

cd saloon-customer-app
eas build:configure        # creates eas.json
eas build --platform android --profile preview
# EAS builds in the cloud → gives you a download link

cd ../saloon-manager-app
eas build:configure
eas build --platform android --profile preview
```

Share the download links. Tap the link on Android → install.  
**Best for:** beta testing with 10–100 users, internal distribution.

---

### Option C — Google Play Store (Public Release)

For public release to all users worldwide.

1. Pay Google's **one-time $25 fee** at [play.google.com/console](https://play.google.com/console)
2. Build production bundles with EAS:
   ```bash
   cd saloon-customer-app
   eas build --platform android --profile production

   cd ../saloon-manager-app
   eas build --platform android --profile production
   ```
3. In Play Console → create two apps:
   - **"Salon"** — for the customer app
   - **"Salon Business"** — for the manager app
4. Upload the `.aab` file to each app → fill in the store listing → submit for review
5. Google reviews in 2–7 days → goes live globally

---

## Part 4 — Complete Step-by-Step Plan

### Step 1 — Set Up Supabase (One Time)

```
1. Go to supabase.com → Sign in → New Project
2. Name: "saloon", Region: Asia South (Mumbai) or Singapore
3. Set a strong database password → Create Project
4. SQL Editor → New Query → paste saloon-api/schema.sql → Run
5. (Optional) Run saloon-api/seed.sql for demo data
6. Settings → API → copy:
     Project URL:  https://xxxxxx.supabase.co
     Anon Key:     eyJ...
```

### Step 2 — Configure Both Apps

Create `.env` files from the examples:

```bash
cd saloon-customer-app
cp .env.example .env
# Edit .env:
# EXPO_PUBLIC_SUPABASE_URL=https://xxxxxx.supabase.co
# EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...

cd ../saloon-manager-app
cp .env.example .env
# Same values
```

### Step 3 — Configure Supabase Auth Settings

In Supabase Dashboard → **Authentication → Settings**:
- **Site URL:** `saloon://`
- **Redirect URLs:** add `saloon://` and `saloon-business://`
- **Email confirmation:** disable for development (or configure SMTP for production)

### Step 4 — Test Locally with Expo Go

```bash
# Prerequisites: Node.js 18+, npm, Expo Go app on your phone

# Terminal 1 — Customer app
cd saloon-customer-app && npx expo start
# Scan QR code with Expo Go

# Terminal 2 — Manager app
cd saloon-manager-app && npx expo start
# Scan QR code with Expo Go
```

### Step 5 — Build APKs for Beta Testing

```bash
npm install -g eas-cli
eas login                 # create free account at expo.dev if needed

# Customer app
cd saloon-customer-app
eas build:configure
eas build --platform android --profile preview
# Wait ~5–10 min → download link appears

# Manager app
cd ../saloon-manager-app
eas build:configure
eas build --platform android --profile preview
```

Add environment variables to `eas.json` before building:
```json
{
  "build": {
    "preview": {
      "android": { "buildType": "apk" },
      "env": {
        "EXPO_PUBLIC_SUPABASE_URL": "https://xxxxxx.supabase.co",
        "EXPO_PUBLIC_SUPABASE_ANON_KEY": "eyJ..."
      }
    },
    "production": {
      "env": {
        "EXPO_PUBLIC_SUPABASE_URL": "https://xxxxxx.supabase.co",
        "EXPO_PUBLIC_SUPABASE_ANON_KEY": "eyJ..."
      }
    }
  }
}
```

### Step 6 — Publish to Play Store

```
1. play.google.com/console → Pay $25 one-time → Create Developer Account
2. Create App → "Salon" → Free → App → Create
3. Production → Releases → Create new release → Upload .aab
4. Fill in:
     - App name: Salon
     - Short description (80 chars)
     - Full description
     - Screenshots (min 2, recommended 8)
     - Feature graphic (1024x500)
     - App icon (512x512 PNG)
     - Category: Lifestyle or Health & Fitness
5. Content rating → complete questionnaire
6. Submit for review (2–7 business days)

Repeat for "Salon Business" (manager app).
```

---

## Part 5 — Cost Breakdown

| Service | Cost | What It Covers |
|---------|------|----------------|
| **Supabase Free** | $0/month | 50,000 MAU, 500 MB DB, 1 GB storage |
| **Supabase Pro** | $25/month | Unlimited MAU, daily backups, 8 GB DB |
| **EAS Build Free** | $0 | 30 builds/month, enough for development |
| **EAS Build Production** | $99/month | Unlimited builds, priority queue |
| **Google Play** | $25 one-time | Both apps live on Play Store forever |
| **Apple App Store** | $99/year | iOS distribution (requires Mac + Apple account) |

**Minimum to launch on Android Play Store: $25 total.**

---

## Part 6 — Architecture Summary

| Component | Where It Lives | How Users Access It |
|-----------|---------------|---------------------|
| PostgreSQL Database | Supabase cloud (AWS) | App calls it over HTTPS |
| Auth / JWT tokens | Supabase cloud | Handled by supabase-js SDK |
| Realtime (bookings, chat) | Supabase cloud (WebSocket) | Auto-managed by supabase-js |
| Customer app | User's Android phone | Downloaded from Play Store |
| Manager app | Salon owner's Android phone | Downloaded from Play Store |
| Your source code | Your computer / GitHub | You build APKs from it — users never see it |

---

## Part 7 — Troubleshooting Common Issues

**"Metro bundler can't connect"**  
→ Phone and computer must be on the same Wi-Fi network when using Expo Go.

**"env variable undefined" in build**  
→ Add env vars to `eas.json` under the build profile (see Step 5 above).  
→ All Expo env vars must start with `EXPO_PUBLIC_`.

**"Row violates RLS policy"**  
→ The user's session JWT doesn't match the RLS condition.  
→ Check the policy for that table in Supabase → SQL Editor.

**"Salon not found" on detail screen**  
→ Run `seed.sql` in Supabase SQL Editor. Check the `salons` table has data.

**Realtime bookings not appearing**  
→ Run this in SQL Editor to verify:  
`SELECT * FROM pg_publication_tables WHERE pubname = 'supabase_realtime';`  
→ Should show: `bookings`, `home_bookings`, `messages`.

**App crashes on startup after building APK**  
→ Check EAS build logs. Usually a missing native dependency or wrong SDK version.  
→ Run `npx expo-doctor` to diagnose.

---

## Part 8 — Going to iOS (Later)

iOS requires:
- A Mac computer (mandatory — Xcode only runs on Mac)
- Apple Developer account ($99/year)
- Run `eas build --platform ios --profile production`
- Submit via App Store Connect

This can be done after Android is launched. The same codebase works for both platforms.
