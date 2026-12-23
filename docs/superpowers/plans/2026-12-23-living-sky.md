# Living Sky Implementation Plan

**Goal:** Rebuild MindWell around a mood-driven sky. **Spec:** `docs/superpowers/specs/2026-12-23-living-sky-design.md`
**Execution:** inline, one session. **Tests:** `npm test` (node:test, no new dependency), `npm run typecheck`, `npm run build`, then a browser pass.

## Tasks
- [x] 1. `src/lib/weather.ts`, `entries.ts`, `safety.ts`, `companion.ts` with tests: palettes, storage parsing, day grouping, streaks, patterns, crisis detection, offline replies
- [x] 2. `components/sky/*`, `context/weather-context.tsx`, `globals.css`: shader, CSS fallback, ink themes, mood slider, painted day tiles
- [x] 3. `/`, `/login`, `/home`: landing, name entry, check-in and day summary
- [x] 4. `/skies`, `/breathe`, `/companion`
- [x] 5. `/feed`, `/games/*`, `/profile`; redirects for retired pages
- [x] 6. Browser verification at desktop and phone width

## Review focus (each pinned by a test or a browser check)
- Corrupt or old saved data: ignored, never a crash
- Two check-ins in one day: one day in the streak, one tile
- Day boundaries use local time, including daylight-saving changes
- Too few entries: no pattern claimed
- No AI key, or the AI call fails: labelled built-in content
