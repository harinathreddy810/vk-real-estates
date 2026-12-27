# VK REAL ESTATES

> **Your Trusted Partner in Every Property Deal.**  
> *From 10 Guntas to 300+ Acres • From Village Agricultural Lands to Premium City Commercial Properties*

A luxury, 3D-animated real estate web platform for **VK REAL ESTATES** — headquartered in **Vikarabad, Telangana**, serving buyers, sellers, builders, and investors across **Telangana & Andhra Pradesh**.

🌐 **Live Website:** [https://vkrealestates.web.app](https://vkrealestates.web.app)  
📞 **Call / WhatsApp:** `+91 7032737712`  
📸 **Instagram:** [@vk_real_estats](https://www.instagram.com/vk_real_estats?lqvp=cHM1bjJxODB5YWEw)  
📢 **WhatsApp Channel:** [Follow VK REAL ESTATES](https://whatsapp.com/channel/0029Vb9jkbx7tkjCdqgzjr0Z)

---

## Key Features

- **Natural 3D Real Estate Hero (`@react-three/fiber` & `@react-three/drei`)**
  - Interactive rolling-green terrain, trees, luxury villas, stone avenue roads, and demarcated land plots with a responsive camera rig for mobile, tablet, and laptop screens.
- **12 Dedicated Public Pages**
  - Home (`/`), About Us (`/about`), Agricultural Lands (`/agricultural-lands`), Farm Lands (`/farm-lands`), Residential Properties (`/residential-properties`), Villas & Apartments (`/villas-apartments`), Open Plots (`/open-plots`), Commercial Properties (`/commercial-properties`), Venture Development Lands (`/venture-development-lands`), Bulk Land Deals (`/bulk-land-deals`), Featured Properties (`/featured-properties`), and Contact Us (`/contact`), plus dynamic property detail pages (`/properties/:id`).
- **Category-Aware Flexible Units & Advanced Search**
  - Buy/Sell requirement toggle, category & sub-type filters, location search, budget range, and flexible extent units (`Guntas`, `Acres`, `Sq. Yds`, `Sq. Ft`).
- **Property Detail Experience**
  - Interactive photo gallery lightbox, MP4/YouTube/Vimeo walkthrough player, plot specifications, embedded Google Map with directions, direct Call/WhatsApp buttons, and inquiry form.
- **Dual Lead Capture (Web3Forms + Supabase)**
  - Contact, Buy/Sell requirement, and property inquiry forms send instant email notifications via **Web3Forms** and log leads into Supabase `inquiries`.
- **Strict Admin Dashboard (`/admin` & `/admin/login`)**
  - Protected by **Firebase Auth** (`app_role: "admin"` custom claims), authorized email whitelist (`VITE_ADMIN_ALLOWED_EMAILS`), session-only persistence, 5-attempt login lockout, and 30-minute idle auto-logout.
  - Create, edit, and delete listings, upload multi-image galleries and walkthrough videos to Supabase Storage (`property-media`), seed sample data, and manage incoming leads.
- **SEO & Google Search Console Ready**
  - `google-site-verification` meta tag, `RealEstateAgent` JSON-LD structured data, Open Graph/Twitter tags, `public/robots.txt`, and `public/sitemap.xml`.

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide React
- **3D Graphics:** Three.js, `@react-three/fiber`, `@react-three/drei`
- **Authentication & Hosting:** Firebase Authentication (Custom Claims) & Firebase Hosting (`vk-real-estates`)
- **Database & Storage:** Supabase PostgreSQL (RLS with Firebase Third-Party Auth) & Supabase Storage (`property-media`)
- **Email Notifications:** Web3Forms API

---

## Project Structure

```text
├── public/
│   ├── images/                # Brand banner & assets
│   ├── robots.txt
│   └── sitemap.xml
├── scripts/
│   └── setAdmin.js            # Assigns { role: "authenticated", app_role: "admin" } claim
├── src/
│   ├── components/            # HeroTerrain3D, Navbar, Footer, PropertyCard, FloatingWhatsApp, etc.
│   ├── config/                # brand.ts (categories, units, extents, contact links)
│   ├── context/               # AuthContext (strict claim & idle-timeout enforcement)
│   ├── data/                  # Curated fallback sample properties
│   ├── lib/                   # firebase.ts & supabase.ts clients
│   ├── pages/                 # Home, About, Category, PropertyDetails, Contact, Admin pages
│   └── services/              # propertyService.ts (CRUD, media upload, Web3Forms + Supabase)
├── supabase/migrations/
│   ├── 001_initial_schema.sql
│   ├── 002_fix_admin_role_rls.sql
│   ├── 003_grant_table_permissions.sql
│   ├── 004_add_category_extent_columns.sql
│   └── 005_seed_dummy_properties.sql
├── firebase.json
├── .firebaserc
└── .env.example
```

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your keys:
   ```bash
   cp .env.example .env
   ```
   Required keys:
   - `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_APP_ID`, etc.
   - `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
   - `VITE_ADMIN_ALLOWED_EMAILS` (comma-separated authorized admin emails)
   - `VITE_WEB3FORMS_ACCESS_KEY`
   - `VITE_WHATSAPP_NUMBER` (`917032737712`)

3. **Run Supabase SQL migrations:**
   Execute the files in `supabase/migrations/` in order (`001` through `005`) in your Supabase **SQL Editor**, and enable **Firebase Auth** (`vk-real-estates`) under **Supabase Authentication → Third-Party Auth**.

4. **Grant Admin Claims:**
   Place your Firebase Service Account JSON as `serviceAccountKey.json` in the project root (gitignored) and run:
   ```bash
   node scripts/setAdmin.js <FIREBASE_USER_UID>
   ```

5. **Start Development Server:**
   ```bash
   npm run dev
   ```

---

## Build & Deploy (Firebase Hosting)

```bash
npm run build
npx firebase-tools login
npx firebase-tools deploy --only hosting
```
