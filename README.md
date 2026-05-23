# Aetherix — AI Roleplay & Worldbuilding

A modern, full-stack AI roleplay platform inspired by Clank.world.
Built with Next.js 16 (App Router), React 19, Tailwind CSS v4, TypeScript,
and Supabase.

> Dark fantasy meets cyberpunk. Forge characters. Chat with worlds.

---

## Stack

- **Next.js 16** + App Router (server components, server actions)
- **React 19**
- **Tailwind CSS v4** with custom design tokens (oklch palette, glassmorphism, animated gradients)
- **TypeScript**
- **Supabase** — auth + Postgres database with Row Level Security
- **shadcn/ui** primitives
- **lucide-react** icons
- **Vercel** deployment ready

---

## Folder Structure

```
app/
  page.tsx                        Landing page
  globals.css                     Tailwind v4 + design tokens
  layout.tsx                      Root layout (fonts, themes)
  api/chat/route.ts               Chat API endpoint (AI plug-in point)
  auth/
    login/page.tsx                Sign in
    sign-up/page.tsx              Sign up
    sign-up-success/page.tsx      Verify-email screen
    callback/route.ts             Email-confirm/OAuth callback
    error/page.tsx                Auth error fallback
  explore/page.tsx                Public character browser (search + filter)
  character/[id]/
    page.tsx                      Character profile
    actions.ts                    Server action to start a new chat
  chat/[id]/page.tsx              Chat room (auth-protected)
  dashboard/
    page.tsx                      User dashboard
    characters/new/page.tsx       Create-character page
    profile/page.tsx              Edit profile
  protected/page.tsx              Legacy redirect → /dashboard
components/
  site-nav.tsx                    Server wrapper that loads user
  site-nav-client.tsx             Top navigation
  site-footer.tsx                 Footer
  character-card.tsx              Reusable glowing character tile
  chat-room.tsx                   Realtime-feeling chat client
  create-character-form.tsx       Character creation form
  profile-form.tsx                Profile editor form
  ui/                             shadcn primitives (button, card, input, ...)
lib/
  types.ts                        Shared TS types
  utils.ts                        cn() and helpers
  sample-characters.ts            Seed data shown when DB is empty
  supabase/
    client.ts                     Browser Supabase client
    server.ts                     Server Supabase client
    middleware.ts                 Auth-aware middleware
middleware.ts                     Wires up Supabase session refresh
```

---

## Setup

### 1. Install

```bash
pnpm install
```

### 2. Environment variables

Copy `.env.example` → `.env.local` and fill in your Supabase project values.

```bash
cp .env.example .env.local
```

| Variable                                  | Description                                         |
| ----------------------------------------- | --------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`                | Your Supabase project URL                           |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`           | Your Supabase anon/publishable key                  |
| `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL`   | Optional dev-only auth redirect proxy               |
| `AI_GATEWAY_API_KEY`                      | Optional — wire up real LLM in `app/api/chat/route` |

### 3. Database schema

Run the SQL below in your Supabase SQL editor (or via the Supabase MCP /
`supabase db push`). It creates `profiles`, `characters`, `chats`,
`messages`, an auto-profile trigger, and full RLS policies.

```sql
-- Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text,
  avatar_url text,
  bio text,
  created_at timestamptz default now()
);
alter table public.profiles enable row level security;
create policy "profiles_select_all" on public.profiles for select using (true);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
create policy "profiles_delete_own" on public.profiles for delete using (auth.uid() = id);

-- Characters
create table if not exists public.characters (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  tagline text,
  description text,
  personality text,
  greeting text,
  avatar_url text,
  tags text[] default '{}',
  is_public boolean default true,
  chat_count integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.characters enable row level security;
create policy "characters_select_public_or_own" on public.characters
  for select using (is_public = true or auth.uid() = creator_id);
create policy "characters_insert_own" on public.characters
  for insert with check (auth.uid() = creator_id);
create policy "characters_update_own" on public.characters
  for update using (auth.uid() = creator_id);
create policy "characters_delete_own" on public.characters
  for delete using (auth.uid() = creator_id);

-- Chats
create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  character_id uuid not null references public.characters(id) on delete cascade,
  title text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.chats enable row level security;
create policy "chats_select_own" on public.chats for select using (auth.uid() = user_id);
create policy "chats_insert_own" on public.chats for insert with check (auth.uid() = user_id);
create policy "chats_update_own" on public.chats for update using (auth.uid() = user_id);
create policy "chats_delete_own" on public.chats for delete using (auth.uid() = user_id);

-- Messages
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.chats(id) on delete cascade,
  role text not null check (role in ('user','assistant','system')),
  content text not null,
  created_at timestamptz default now()
);
alter table public.messages enable row level security;
create policy "messages_select_own" on public.messages for select using (
  exists (select 1 from public.chats c where c.id = chat_id and c.user_id = auth.uid())
);
create policy "messages_insert_own" on public.messages for insert with check (
  exists (select 1 from public.chats c where c.id = chat_id and c.user_id = auth.uid())
);
create policy "messages_delete_own" on public.messages for delete using (
  exists (select 1 from public.chats c where c.id = chat_id and c.user_id = auth.uid())
);

-- Auto-create a profile when a new user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();
```

### 4. Run dev server

```bash
pnpm dev
```

Open `http://localhost:3000`.

---

## Adding real AI responses

The chat endpoint at `app/api/chat/route.ts` ships with a friendly local stub
so the app works out of the box. To enable real LLM responses:

1. `pnpm add ai`
2. Set `AI_GATEWAY_API_KEY` (or any zero-config provider env var) in your
   environment.
3. Replace the `generateReply` stub with a real call:

   ```ts
   import { generateText } from "ai"

   const { text } = await generateText({
     model: "openai/gpt-5-mini",
     system: `You are ${character.name}. ${character.personality ?? ""}
   ${character.description ?? ""}`,
     prompt: userMessage,
   })
   return text
   ```

For streaming responses, swap to `streamText` and stream the response back to
the chat UI.

---

## Deploying to Vercel

1. Push this repo to GitHub.
2. Import the project at [vercel.com/new](https://vercel.com/new).
3. In **Project Settings → Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `AI_GATEWAY_API_KEY` (if you wired up real AI)
4. In **Supabase → Authentication → URL Configuration**, add your Vercel
   deployment URL to the allowed redirect URLs (e.g.
   `https://your-app.vercel.app/auth/callback`).
5. Deploy. Done.

---

## Beginner-friendly tips

- All routes that need a logged-in user are protected by `middleware.ts`
  (`/dashboard/*`, `/chat/*`).
- `lib/sample-characters.ts` ships seed data so the explore + landing pages
  look alive even before any character exists in your DB.
- Style tokens live in `app/globals.css`. Tweak `--primary` and `--accent`
  to rebrand the entire site.
- Each page is small and split into reusable components. Read the page,
  follow the component imports — that's the whole map.

Have fun forging worlds.
