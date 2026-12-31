# Project memory

## Product intent & audience

- Hindi-speaking audience (India); app is a farmer-focused MSP crop procurement portal built with Vite + React and a Supabase backend.
- Full user cycle works end-to-end: farmer registration → login → crop submission → token issuance → tracking → admin status updates → payment calculation.
- 8 pages: home, register, login, dashboard, crop entry, schedule, tracking, admin — all linked via a working menu.
- Home page has a 10-photo farmer slideshow hero (Pexels, auto-advance 3s, cross-fade, dot navigation).

## Brand personality & voice

- Assistant communication in Hindi (Hinglish), friendly and explanatory; UI content is in Hindi.

## Visual design & UX direction

- Hero slideshow pattern: 10 farmer photos, cross-fade transitions, round dot indicators for jump-to-slide.
- Farmer photo preference: well-dressed, smiling farmers (clean kurta, pagdi/safa, neat shirts) in lush green or mustard-flower fields; avoid unattractive depictions.
- Slideshow confined to hero; rest of home page intentionally unchanged.

## Decisions, constraints & rationale

- Database has 6 tables; all were found empty and were reseeded with demo data (crops with MSP rates, purchase centers, schedule slots, demo farmer accounts, sample applications, notifications). Reseeding only fills empty rows — existing user data is never overwritten.
- Authentication is simple/demo-level; database RLS is currently open (anyone can technically read all data). Hardening security is deferred until real farmer data is stored — flagged to user.
- Fade transition chosen for slideshow smoothness.

## Open questions & assumptions

- Whether user wants RLS/authentication hardened now or later is unconfirmed.
- Whether other sections need localization or slideshow controls (pause/play, arrows) is unconfirmed.
- Broader long-term purpose beyond the current portal demo (production deployment vs. showcase) is unclear.