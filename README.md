# Slotly — Scheduling System

A small Calendly-style scheduler. Signed-in users save the times they are available and generate booking links. Anyone with a link can pick a date on a calendar and book a 30-minute slot.

- **Backend**: Node, TypeScript, Express 5, MongoDB (Mongoose), Joi, JWT
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Redux Toolkit / RTK Query, Formik + Yup, [corbel](https://www.npmjs.com/package/corbel)

## Scope

Development followed the brief as written. Every requirement is implemented the way the brief describes it, including the parts that would work differently in a real product (see [Production note](#production-note)).

The **only** addition is one small improvement, described in [Beyond the brief](#beyond-the-brief-small-improvement). It is marked as such in the code too.

## Running locally

Requirements: Node 20+ and a MongoDB instance.

```bash
# API → http://localhost:4000/api
cd backend
cp .env.example .env        # set the two token secrets (32+ random characters each)
npm install
npm run dev

# App → http://localhost:5174
cd frontend
cp .env.example .env
npm install
npm run dev
```

If you change the frontend's port or domain, add its origin to `CORS_ORIGINS` in `backend/.env`.

| | Backend | Frontend |
|---|---|---|
| Dev server | `npm run dev` | `npm run dev` |
| Type check | `npm run typecheck` | `npm run typecheck` |
| Tests | `npm test` (slot generation) | |
| Lint | | `npm run lint` |
| Production build | `npm run build` then `npm start` | `npm run build` (static files in `dist/`) |

## How it works

1. **Sign up / sign in.** The access token is kept in memory only. The refresh token is an httpOnly cookie, backed by a revocable session and rotated on every refresh. On page load the app exchanges the cookie for a new access token. On a 401 it refreshes once and retries the request.
2. **Availability** (`/availability`). Pick a date, a start time and an end time, then save. The list beside the form is built only from save responses (there is no list API), so a page refresh clears it while the data stays in the database. **Generate link** creates a new public link each time.
   > **Why is the link different on every click?** The brief says *"for other booking links, the slot should be available"*, so one user can have several independent links. Each click creates a new link. All links show the owner's same availability, but **bookings are tracked per link**: booking 10:30 on link A hides it on link A only, and link B still offers it. In practice, different links can go to different audiences (for example clients and interviews), and each gets the full set of slots. Each link's address is a random 12-character code, so links can't be guessed or enumerated, and any address that was never generated returns a 404.
3. **Booking** (`/book/:slug`). The calendar enables only future dates with free slots. Picking a date shows its 30-minute slots as chips. **Book** reserves the selected slot. A booked slot disappears from that link only; the owner's other links still offer it. Unknown links show a 404 page.

## Constraints from the brief

| Constraint | How it is met |
|---|---|
| **Best practices for code structure, validation and UI/UX** | Backend modules are layered `routes → controller → service → model`, with shared middleware for auth, validation, errors and rate limits, and env config validated at startup. Frontend is organised by feature: RTK Query endpoints, slices, pages and components per feature, plus shared UI, layouts and lib helpers. Reusable components (corbel inputs bound to Formik, `Calendar`, `Chip`), lazy-loaded routes, accessible markup (labels, `aria-*`, keyboard-usable calendar and chips), loading and empty states. |
| **Client-side and server-side validation** | Client: Yup schemas in every form (register, login, availability, booking), with inline field errors. Server: Joi on every body and query (`validate` middleware), with matching rules and messages. Business rules (future times only, at least 30 minutes, no overlapping availability, slot must fall inside availability) are checked on the server too. |
| **Error handling and user feedback** | One central error handler with a consistent `{ message, errors? }` shape and correct status codes (400 / 401 / 404 / 409 / 422 / 500, with no internal details in production). Toasts for success and failure, inline field errors, a 404 page for invalid links and unknown routes, retryable error states, and a clear message when a slot was just taken. |
| **Performance and scaling** | Stateless access tokens (no database lookup per request). Indexes on every query path. The public slot endpoint serves one calendar month per request. Double booking is prevented by a unique `(link, startAt)` index, which holds across concurrent requests and multiple instances. Lean queries with only the needed fields, parallel queries, route-level code splitting, and RTK Query caching. |

Security: helmet, CORS allow-list from env, rate limits on auth and booking endpoints, bcrypt password hashing, unguessable 72-bit link slugs, refresh cookie limited to `/api/auth`.

## Beyond the brief (small improvement)

> **Not part of the requirements.** We added this as a small improvement, to make bookings useful to the owner and to show a typical paginated GET flow.

- **Visitor details on booking.** The public booking form asks for the visitor's **name** and **phone number**, validated on both client and server.
- **Bookings tab for the owner** (`/bookings`). Lists the bookings made on all of the owner's links, split into **Upcoming** and **Past** tabs. Each row shows date, time, visitor name, phone (tap to call) and the link used.
- **API:** `GET /api/bookings?scope=upcoming|past&page&limit` (authenticated, server-side pagination, backed by an `{ owner, startAt }` index).

Remove it and the app is exactly the brief again: the booking form goes back to just "Book", and the Bookings tab goes away.

## Production note

Some requirements in the brief are deliberately artificial. They test specific skills and would work differently in a real product:

- **The availability list comes only from save responses and disappears on refresh.** This checks that a mutation response can drive the UI without refetching, and that frontend state is handled correctly. A real product would load the list with a `GET` endpoint, so it survives refreshes and shows the same data on every device.
- **A booking captures only the slot.** Without contact details, the owner can't tell who booked. The improvement above addresses that part.

## Future improvements (not built)

Ideas for a production version, intentionally left out to stay within the brief:

- **Availability management:** `GET` to list saved availability (as a list or a calendar view), plus **edit** and **delete**, with checks so slots that already have bookings are protected.
- **Booking lifecycle:** cancel and reschedule (by the owner and the visitor), and a booking detail view.
- **Notifications:** email or SMS confirmation to both parties, reminders before the appointment, and calendar invites (`.ics`, Google or Outlook sync).
- **Visitor details:** optional email, notes or an agenda, and custom questions per link.
- **Link management:** list, name, disable or expire links. Per-link availability, slot length, buffers between meetings, and minimum notice.
- **Time zones:** an owner timezone setting, shown on the public page next to the visitor's timezone.
- **Owner dashboard:** today's and this week's appointments, with search and filters.
- **Operations:** Redis-backed rate limiting (needed for multiple instances), structured logging, OpenAPI docs, integration and end-to-end tests in CI, Docker setup.
