# Kartik News

Responsive news portal starter using Next.js App Router + Supabase.

## Features
- Mobile-first editorial homepage with category navigation, breaking banner, featured story and latest news
- Dynamic article detail route (`/news/[slug]`)
- Admin login and article CRUD/publish workflow (`/admin`)
- Image upload to Supabase Storage
- Video URL/embed field (use YouTube/Vimeo embeds initially; don't upload large video files to database storage)
- Draft/published status and publication date
- Supabase Row Level Security policies

## 1. Install
```bash
npm install
cp .env.example .env.local
npm run dev
```

## 2. Supabase setup
Create a Supabase project, then run `supabase/schema.sql` in SQL Editor.
Create a public Storage bucket named `news-media` (or run the storage policies in the schema).
Create your admin user in Supabase Authentication. In SQL Editor, grant that user the `admin` role:
```sql
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users where email = 'YOUR_ADMIN_EMAIL';
```

Set these in `.env.local`:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Never expose a Supabase service-role key in browser code.

## 3. Deploy free
- Push this folder to GitHub.
- Deploy the Next.js app to a provider that supports Next.js (Cloudflare Workers with OpenNext, or a suitable free-tier Next.js host).
- Add the same environment variables in the deployment dashboard.
- Supabase Free provides a free database/auth/storage allowance; check current limits and inactivity-pause rules before relying on it for production.

## Important production checklist
- Set a custom domain and HTTPS
- Add proper editorial/admin accounts and MFA
- Add backup/export strategy
- Add image optimization and caching
- Add spam/rate limiting and audit logs
- For high traffic or video, use a dedicated CDN/video platform

## Daily RSS news import (Vercel)

The Vercel Cron Job calls `/api/cron/news` every day at 03:00 UTC (08:30 India Standard Time). It imports up to five recent stories from BBC News RSS feeds, avoids publishing the same feed link twice, and adds an original-source link to each article. The imported story content is limited to the publisher's RSS summary and attribution.

Before deploying:
1. Run the updated `supabase/schema.sql` in the Supabase SQL Editor. It adds the `source_url` column used for attribution links.
2. In Vercel Project Settings → Environment Variables, add `SUPABASE_SERVICE_ROLE_KEY` using the Supabase service-role key. This must remain server-only and must never use a `NEXT_PUBLIC_` prefix.
3. Add `CRON_SECRET` with a long random value. Vercel sends it as a Bearer token to protect the scheduled endpoint.
4. Deploy to production. Vercel Cron runs on production deployments; the schedule uses UTC and may run within Vercel's schedule precision for your plan.

The import route returns a count of newly created stories. If fewer than five recent, unique feed stories are available, it publishes those available; it does not manufacture headlines or article details.
