# MindWell: the living sky

**Why.** Make MindWell the most distinctive and best-looking site of its kind. Treated as a showpiece: no real accounts, data stays in the visitor's browser.

**Idea.** Your mood is weather. A live animated sky fills the site; seven moods run storm, rain, drizzle, fog, breaking cloud, clear, golden. The type reacts too: headlines are heavy and narrow in a storm, light and wide in clear weather.

## What it does
- **Front page:** the sky and the mood slider, playable before giving a name.
- **Today:** check-in on one screen (mood, feelings, causes, optional question), then a summary with tips.
- **Your skies:** each logged day is a small painted sky in a year calendar, with patterns drawn from real entries. An example year, clearly labelled, for empty accounts.
- **Breathe:** guided breathing; clouds and optional wind sound follow the breath.
- **Companion:** honest about being an AI, never diagnoses, remembers the conversation; crisis help is always one tap away and appears on its own when a message suggests danger, without relying on the AI.
- **Read:** complete articles. **Play:** the site's own four games, restyled. MindQuest's question and streak move into the daily check-in.
- Works on phones, by keyboard, with reduced motion, and without an AI key (labelled built-in content).

## Not doing
Real accounts, a server database, medical diagnosis, invented experts or statistics.

## Approaches
1. **Shader sky over the existing Next.js app (picked).** One small WebGL shader; smooth blending between moods; no new dependency.
2. Video or image backgrounds: heavy downloads, no blending between moods.
3. Three.js scene: a large library for a flat sky.

## Constraints
Keep Next.js, Tailwind, shadcn/ui and Genkit/Gemini. Lightning is slow and dim, and off with reduced motion. Text contrast at least 4.5:1 in all seven skies.
