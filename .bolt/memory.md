# Project memory

## Product intent & audience

- Portfolio-style web app with frontend + Express/MongoDB backend; features include skills and projects lists (view + add items).
- Audience inferred: recruiters/visitors viewing the portfolio; owner manages content.

## Brand personality & voice

- No explicit brand context yet; portfolio implies a professional, personal-presentation tone.

## Visual design & UX direction

- Standard React (Vite) frontend; no distinctive design tokens confirmed yet.

## Decisions, constraints & rationale

- Project uses `frontend/` and `backend/` folders with no root package.json; deployment build runs at project root.
- Fixed deployment by adding a root package.json that builds the frontend (build runs inside `frontend`), and configuring the frontend build output to land in root `dist/`. Build verified passing.
- Deployed artifact is frontend-only; Express/MongoDB backend is not hosted — API base URL points to local machine, so skills/projects fetches fail in production (empty lists, adding items broken).
- A Supabase database is included with the project; migrating skills/projects data to Supabase was proposed (not yet done) as the path to a fully functional deployment.
- A stray root lockfile existed previously; root build config is now intentional.

## Open questions & assumptions

- Does the user want to move skills/projects data to the included Supabase database (pending their answer)?
- Backend hosting strategy (Supabase migration vs. separate host) undecided.
- Assumption: frontend-only deployment is acceptable short-term; backend features degraded in production until backend is hosted.