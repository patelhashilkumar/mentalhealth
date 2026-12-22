<p align="center">
  <img src="docs/assets/banner.svg" alt="MindWell" width="100%">
</p>

<p align="center">
  <img alt="framework: Next.js 15" src="https://img.shields.io/badge/framework-Next.js%2015-000000?logo=nextdotjs&logoColor=white">
  <img alt="language: TypeScript" src="https://img.shields.io/badge/language-TypeScript-3178C6?logo=typescript&logoColor=white">
  <img alt="AI: Genkit + Gemini 2.5 Flash" src="https://img.shields.io/badge/AI-Genkit%20%2B%20Gemini%202.5%20Flash-8E75B2?logo=googlegemini&logoColor=white">
  <img alt="style: Tailwind + shadcn/ui" src="https://img.shields.io/badge/style-Tailwind%20%2B%20shadcn%2Fui-06B6D4?logo=tailwindcss&logoColor=white">
</p>

<p align="center"><b>An AI health and wellness app</b><br>
<i>Log your mood, get tips that fit it, read a generated feed and take a break with small games.</i></p>

<p align="center">
  <a href="https://studio--studio-639994847-66f7a.us-central1.hosted.app/login"><b>Live demo</b></a> |
  <a href="#quickstart"><b>Quickstart</b></a> |
  <a href="#how-the-ai-is-used"><b>How the AI is used</b></a>
</p>

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%"></p>

## Preview

<p align="center"><img src="docs/assets/screenshot.png" alt="The sign-in page of the live demo" width="90%"></p>

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%"></p>

## Features

| Feature | What it does |
|---|---|
| **AI Doc** | Supportive, conversational answers to health questions |
| **Mood tracking** | Pick your mood on a dial |
| **Insights** | Summaries and tips based on mood and profile |
| **MindQuest** | A daily question that builds a streak |
| **Feed** | AI-written articles on mental health and growth |
| **Games** | Memory Grid, Mindful Maze, PulseRunner, Serene Serpent |
| **Profile** | Interests and stressors to personalise results |

> MindWell is a learning project. It is not medical advice and does not replace a professional.

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%"></p>

## How the AI is used

<p align="center"><img src="docs/assets/flow.svg" alt="Animated diagram of how MindWell works" width="100%"></p>

The flows live in `src/ai/flows/`: health consultation, daily question, feed, mood insights and mood summary.

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%"></p>

## Quickstart

```bash
git clone https://github.com/patelhashilkumar/mentalhealth.git
cd mentalhealth
npm install
npm run dev
```

Open **http://localhost:3000**. AI features need a Gemini API key in `.env` as `GEMINI_API_KEY`.

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%"></p>

## Repository

```text
src/app/        pages: home · ai-doc · feed · games · profile · login
src/ai/         Genkit setup and flows
docs/           the product blueprint
apphosting.yaml Firebase App Hosting
```
