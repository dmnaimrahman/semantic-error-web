# Semantic Error — Agency Website & Full-Control Admin CMS

A dark-mode, high-conversion agency website for **Semantic Error** inspired by `https://mzmedia.digital/`, built with **Next.js App Router, TypeScript, Tailwind CSS, Supabase, and Cloudinary**, ready to connect from **GitHub to Vercel**.

## Stack

- **Frontend & API:** Next.js App Router + TypeScript + Tailwind CSS
- **Database:** **Supabase** (`semantic_error_config` & `semantic_error_leads` tables)
- **Image Storage:** **Cloudinary** (via `/api/upload`, with local `public/uploads/` fallback in dev)
- **Admin CMS:** Built-in at `/admin` (edit every page, section, specialty, blog post, image, and lead inquiry)

## Deploying to Vercel via GitHub

1. Push `semantic-error-web` to your GitHub repository:
   ```bash
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git branch -M main
   git push -u origin main
   ```
2. Import the repository in **Vercel** (`New Project`).
3. In Vercel **Settings → Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL` (`https://zzeykybfsilvibhsflsw.supabase.co`)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (optional, recommended for production)
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (or `CLOUDINARY_URL`)
   - `ADMIN_PASSWORD` and `ADMIN_SECRET`
4. Deploy! Visit `/admin` to log in and customize anything on the site.
