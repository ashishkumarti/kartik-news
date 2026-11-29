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
