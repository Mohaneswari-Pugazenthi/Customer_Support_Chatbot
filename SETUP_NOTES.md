# NovaMart Support — Frontend (Step continued)

## What's in this delivery

Everything under `src/` replaces the placeholder scaffold — `App.tsx`, `main.tsx` (untouched,
already correct), `index.css`, and every file in `api/`, `components/`, `context/`, `hooks/`,
`pages/`, `routes/`, `types/`. Two root config files are updated:

- `package.json` — added `react-hook-form` (you asked for it, wasn't in the original deps) and
  `@tailwindcss/typography` (powers the `prose` classes used to render markdown AI answers).
- `tailwind.config.js` — same as before, plus the typography plugin registered.

`vite.config.ts`, `tsconfig.json`, `index.html`, `postcss.config.js` were left exactly as they
were — no changes needed.

**No backend files were touched.**

## Install

```bash
npm install
npm run dev
```

## Important: backend status

I read through `routes.zip` / `services.zip` before building this. Worth flagging clearly:
only **`POST /chat`** and **`POST /clear-memory`** (`routes/chat.py`) are actually implemented.
Every other route file is a stub that raises `NotImplementedError`:

| Route file | Status |
|---|---|
| `routes/chat.py` | ✅ Live |
| `routes/auth_routes.py` | ❌ `signup`, `login`, `forgot-password`, `me` all raise `NotImplementedError` |
| `routes/ticket_routes.py` | ❌ create/list both stubbed |
| `routes/feedback_routes.py` | ❌ stubbed |
| `routes/admin_routes.py`  | ❌ users/conversations/analytics all stubbed |
| `routes/kb_routes.py`   | ❌ upload/rebuild stubbed |

So the frontend is built **against the contract already defined in `backend/schemas.py`**
(`UserSignup`, `TokenResponse`, `TicketOut`, etc.) — it's ready to go the moment each route is
implemented, but until then:

- **Login / Register / AI Chat work as real user flows only for the Chat page** — that's the one
  route that's live, and `pages/customer/Chat.tsx` calls it directly.
- Login/Register forms will submit to `/auth/login` and `/auth/signup` and surface whatever error
  the backend currently returns (a 501/500 from the `NotImplementedError`).
- Every other page (Tickets, Knowledge Base, admin Users/Analytics/Feedback/Live Chats) calls its
  real intended endpoint via TanStack Query, and renders a clear **"this isn't implemented yet"**
  empty state instead of crashing or faking data, so you can see exactly what's wired up already.
- Conversation history is persisted in `localStorage` per logged-in user for now, since there's no
  customer-facing "list my conversations" endpoint yet (only the admin-only
  `GET /admin/conversations`). Swap `hooks/useConversations.ts` for real API calls once that
  route exists.
- A few endpoints referenced from the frontend (`PATCH /tickets/{id}`, `GET /admin/tickets`,
  `GET /knowledge-base`, `GET /admin/feedback`) aren't in the current route files at all —
  they're the natural next additions given what `schemas.py` and the page requirements imply.
  They're isolated in `api/*.ts` with comments marking them as "anticipated," so nothing breaks
  if they 404 today.

## What's included

**Customer:** Login, Register, Forgot Password, Dashboard, AI Chat (live), Conversation History,
Knowledge Base, Support Tickets, Profile, Settings.

**Admin:** Dashboard, User Management, Knowledge Base Management (upload/rebuild), Ticket
Management, Analytics (Recharts), Feedback, Live Chats, Settings.

**Infra:** React Router route table with protected/role-gated routes and guest-only auth routes,
Axios client with JWT interceptor + 401 auto-logout, AuthContext, TanStack Query throughout,
React Hook Form on every form, Framer Motion transitions, dark theme + glassmorphism UI kit
(Button/Input/Textarea/Card/Badge/Modal/Avatar/Spinner), responsive sidebar + mobile drawer nav,
404 and Unauthorized pages, a top-level ErrorBoundary, and toast notifications.
