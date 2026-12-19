# Carefolio

Connected patient medical records and 10-second clinical triage for safer clinic visits in Bangladesh.

## Core Features

- **Patient Dashboard (`/dashboard`)**: Centralized view of medications, allergies, recent antibiotics, lab trends, and uploaded documents.
- **Snap to Save (`/snap`)**: Compresses uploaded prescription/lab photos on the client and extracts structured brand/generic medicines, dosages, lab values, and plain-language English/Bangla summaries using the **Google Gemini API** (`gemini-4-hydrogen`, Structured Outputs, `store: false`), with a mandatory **Review & Confirm** step before saving.
- **Recent Antibiotic Guard**: Deterministically surfaces antibiotics taken within the last `0–30` and `31–90` days at the top of the Doctor View to help prevent blind repeat prescribing.
- **Allergy & Medicine-Clash Alerts**: Cross-checks recorded allergies (including drug-family cross-sensitivity such as penicillin/cephalosporin), duplicate active generics across different brand names, and high-risk drug–drug interactions.
- **Past Test Comparison (`/labs`)**: Groups repeated lab results by normalized `test_key` side-by-side over time.
- **Instant QR Sharing & 10-Second Doctor View (`/share` & `/visit/[token]`)**: Generates temporary, revocable SHA-256 hashed QR links so any doctor can view a concise clinical safety summary without clinic software integration or login.
- **Bilingual (`EN / বাংলা`) & Light/Dark Theme**: Responsive desktop + mobile UI with cookie-backed English/Bangla and Light/Dark switchers.

## Tech Stack

- **Framework**: Next.js 16 (App Router, TypeScript, Tailwind CSS v4)
- **Backend & Storage**: Supabase (Postgres with RLS, Auth, Private Storage)
- **AI Vision & Extraction**: `@google/genai` (Google Gemini API)
- **Testing**: Vitest (`npm test`)

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your credentials:
   ```bash
   cp .env.example .env.local
   ```
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `GEMINI_API_KEY`
   - `SUPABASE_SECRET_KEY` *(optional, for generating signed original-document thumbnails inside `/visit/[token]`)*
3. Apply the SQL migrations in `supabase/migrations/` to your Supabase project.
4. Run checks and start the dev server:
   ```bash
   npm test && npm run build
   npm run dev
   ```

## Deploying to Netlify

`netlify.toml` is preconfigured for Next.js SSR (`@netlify/plugin-nextjs`). Connect this repository in Netlify, add the environment variables from `.env.example`, and deploy.
