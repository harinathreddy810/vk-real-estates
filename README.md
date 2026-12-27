# VK Real Estates — Luxury Land & Plot Showcase

A luxury 3D-animated real estate web application built for **VK Real Estates** using React, Vite, Tailwind CSS, Three.js (`@react-three/fiber` & `@react-three/drei`), Framer Motion, Firebase Authentication, Firebase Hosting, and Supabase (PostgreSQL + Storage).

## Firebase Project Details
- **Project Name:** Vk Real Estates
- **Project ID:** `vk-real-estates`
- **Project Number:** `99011546210`
- **Target Hosting Domain:** `https://vkrealestates.web.app` (configured in `firebase.json` with `"site": "vkrealestates"`).
  > Note: In the Firebase Console under **Hosting -> Add another site**, create the site ID `vkrealestates` so `firebase deploy --only hosting` deploys directly to `https://vkrealestates.web.app`.

## Setup Instructions

### 1. Environment Variables
Copy `.env.example` to `.env` and fill in your Firebase Web App and Supabase credentials:

```bash
cp .env.example .env
```

### 2. Supabase Database & Storage Setup
1. Open your Supabase project's **SQL Editor**.
2. Run the migration script in `supabase/migrations/001_initial_schema.sql`.
   - Creates `properties`, `property_media`, and `inquiries` tables.
   - Enables Row Level Security (RLS) with public `SELECT` on listings/media, public `INSERT` on `inquiries`, and strict `(auth.jwt() ->> 'role') = 'admin'` enforcement on all admin writes.
   - Creates the public `property-media` Storage bucket and its admin-only upload/delete policies.
3. In **Supabase Dashboard -> Authentication -> Sign In / Providers -> Third-Party Auth**, add **Firebase Auth** and enter Firebase Project ID `vk-real-estates`.

### 3. Assign Admin Role via `scripts/setAdmin.js`
1. Download your Firebase Admin SDK Service Account JSON from **Firebase Console -> Project Settings -> Service accounts -> Generate new private key** and save it as `serviceAccountKey.json` in the project root (gitignored).
2. Create an Email/Password user in **Firebase Console -> Authentication** and copy their UID.
3. Run:
   ```bash
   node scripts/setAdmin.js <FIREBASE_USER_UID>
   ```
4. Sign in at `/admin/login`.

### 4. Local Development & Build
```bash
npm install
npm run dev
npm run build
```

### 5. Deploy to Firebase Hosting (`vkrealestates.web.app`)
```bash
npm run build
npx firebase-tools login
npx firebase-tools deploy --only hosting
```
