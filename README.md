# Smart Bookmarks

Simple, private bookmark manager built with Next.js (App Router), Supabase (Auth / Database) and Tailwind CSS.

---

## Project Goal (Requirements)
- Google OAuth sign-up / sign-in only (no email/password).
- Logged-in users can add a bookmark (title + URL; comments optional).
- Bookmarks are private to each user (stored with `user_id`).
- Deploy to Vercel with a working live URL.

---

## Tech Stack
- Next.js (App Router)
- Supabase (Auth, Postgres)
- Tailwind CSS

---

## Issues Faced While Developing
## Problems Faced & How I Resolved Them

- **Row-Level Security (RLS) issues**  
  Setting up Supabase RLS policies caused problems where some operations (like deleting or fetching bookmarks) were failing for certain users.  
  Fix: Carefully configured RLS policies to allow each user to access only their own bookmarks, and ensured that deleted rows returned correctly using `REPLICA IDENTITY FULL`.

- **OAuth redirect issues**  
  After signing in with Google, redirection sometimes caused 404 errors or didn’t fetch the session properly.  
 Fix: Verified that the redirect URLs in Supabase Auth matched exactly with the deployed and local URLs (`/bookmarks`). Also ensured that the client correctly fetched the user session after redirect.

- **Adding bookmarks failed occasionally**  
  Sometimes inserts failed if the URL was malformed or the title field was empty.  
  Fix: Added frontend validation to ensure title and URL are provided and normalized URLs to include `https://` if missing.

- **Supabase table setup confusion**  
  Initially, the table was missing required columns or REPLICA IDENTITY was not set, causing errors.  
  Fix: Added all necessary columns (`id`, `user_id`, `title`, `url`, `comments`, `created_at`) and ran `ALTER TABLE public.bookmarks REPLICA IDENTITY FULL` to ensure full row data was returned on deletions and updates.

- **Toast notifications appearing double**  
  On some actions, like adding a bookmark, toast messages would show twice.  
  Fix: Fixed by ensuring that toast calls were not duplicated due to multiple renders or leftover subscriptions.

- **Testing and debugging issues**  
  Without proper logs, it was difficult to understand why some operations failed.  
  Fix: Added `console.log` statements in the client to track payloads and API responses, helping identify mismatches or RLS policy blocks.


## Quick Local Setup
1. Clone the repository and install dependencies:
   ```bash
   git clone <your-repo-url>
   cd smart-bookmarks
   npm install
Create a .env.local file in the project root and add your Supabase keys:


NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon_key>
Start the development server:



npm run dev
Open http://localhost:3000 in your browser.

##Supabase Setup (Required)
Create a Supabase project.

Auth → Providers: enable Google and set redirect URLs exactly:

http://localhost:3000/bookmarks


Create a bookmarks table with the following example columns:

id (primary key)

user_id (uuid) — owner

title (text)

url (text)

comments (text, optional)

created_at (timestamptz default now)

Ensure proper Row-Level Security (RLS) policies so users can only access their own bookmarks.




## Deployment (Vercel)
Push the repository to GitHub.

Create a Vercel project from the repo.

Configure environment variables in Vercel (same keys as .env.local).

Add production redirect URL in Supabase Auth

Deploy and verify login and bookmark functionality on the live URL.

## Submission Checklist
Public GitHub repo URL

Live Vercel URL with functioning Google OAuth

README describing setup and fixes