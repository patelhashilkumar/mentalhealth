<p align="center">
  <img src="docs/assets/lighting-up.gif" alt="A large yellow button says I need my people. It is pressed, and three names light up one after another: Mum is bringing food, Arjun is staying on a call, Dev is coming over." width="100%">
</p>

<h1 align="center">MindWell</h1>

<p align="center">
  <b>One button. Your people come.</b><br>
  Mental illness makes it hard to ask for help, and the people who love you don't know what to do.<br>MindWell sorts out both.
</p>

<p align="center">
  <a href="https://mindwell.renuchaudhary-astro.workers.dev"><img alt="Open MindWell" src="https://img.shields.io/badge/Open_MindWell-ffb11f?style=for-the-badge"></a>
  <a href="https://mindwell.renuchaudhary-astro.workers.dev/learn"><img alt="How to help someone" src="https://img.shields.io/badge/How_to_help_someone-86cbff?style=for-the-badge"></a>
  <a href="https://github.com/patelhashilkumar/mentalhealth/actions/workflows/check.yml"><img alt="Checks" src="https://img.shields.io/github/actions/workflow/status/patelhashilkumar/mentalhealth/check.yml?style=for-the-badge&label=checks&labelColor=2b0f2e&color=86e5b4"></a>
</p>

> [!IMPORTANT]
> MindWell is not an emergency service and does not replace treatment. If someone is in danger, call your local emergency number, or [find a helpline](https://findahelpline.com).

## How it works

**On a good day,** you choose up to five people and give each one a job. Mum brings food. Dev stays on a call. Each of them takes a two-minute lesson on what helps with your illness, and what makes it worse.

**On a bad day,** you press one button and say how bad it is. You don't explain anything. Your people already know what to do, and their names light up as they answer.

![Choosing between Heavy, Bad and Come now, and then Mum, Dev and Ana all lit up with what they are doing.](docs/assets/your-side.png)

**They** see one screen: the job, what to say and what not to say. When it's over, they can tell you they were glad you asked. You see that the next time asking feels too hard.

![Four phone screens a helper sees: the invitation, the lesson on OCD, the bad day, and saying glad you asked.](docs/assets/their-side.png)

**Afterwards,** they get a nudge to say hello now and then for a year, because support usually fades once a crisis is over.

## Made for the hard parts

| When | MindWell |
|---|---|
| Someone can't help today | They say so privately. You only ever see "No answer yet" |
| Nobody answers | It asks the next person, then shows helplines. It never pretends help is coming |
| It gets worse | **Come now** asks everyone at once, with crisis steps for them and helplines for you |
| Your people get tired | They set limits and quiet hours, take breaks, and get asked how they are |
| There's no internet | The helplines still open |
| Someone looks over your shoulder | The ✕ at the top leaves the site at once |

## Eight lessons

Some kind help makes an illness worse. Reassuring someone with OCD can feed it. So every helper learns first, and anyone can read the lessons:

[Depression](https://mindwell.renuchaudhary-astro.workers.dev/learn/depression) &nbsp; [Panic and anxiety](https://mindwell.renuchaudhary-astro.workers.dev/learn/panic) &nbsp; [OCD](https://mindwell.renuchaudhary-astro.workers.dev/learn/ocd) &nbsp; [PTSD](https://mindwell.renuchaudhary-astro.workers.dev/learn/ptsd) &nbsp; [Bipolar disorder](https://mindwell.renuchaudhary-astro.workers.dev/learn/bipolar) &nbsp; [Psychosis](https://mindwell.renuchaudhary-astro.workers.dev/learn/psychosis) &nbsp; [Eating disorders](https://mindwell.renuchaudhary-astro.workers.dev/learn/eating) &nbsp; [Addiction](https://mindwell.renuchaudhary-astro.workers.dev/learn/addiction)

They summarise guidance from Mental Health First Aid, the NHS, NIMH, Beat and others, and link to it. **A clinician has not reviewed them yet.**

## Why it might help

| What studies found | What MindWell does with it |
|---|---|
| Suicidal teenagers chose caring adults, who were taught and supported. [11 to 14 years later](https://pubmed.ncbi.nlm.nih.gov/30725077/), 2 had died, against 13 in the other group. The [first-year results were small](https://pubmed.ncbi.nlm.nih.gov/19803568/) | Helpers learn first and get support themselves |
| People [underestimate how willing others are to help](https://pubmed.ncbi.nlm.nih.gov/36067802/) | "Glad you asked" waits under your button |
| Regular letters after a crisis were followed by [fewer suicides for two years](https://pubmed.ncbi.nlm.nih.gov/11376235/), fading as contact stopped | A year of small hellos |
| Criticism at home [predicts relapse](https://pubmed.ncbi.nlm.nih.gov/9633674/) | Every page says what not to say |

These programmes were mostly run by professionals. MindWell itself has not been studied, and does not claim to work until it has. The [full plan](docs/plan.md) has every source, with its weak points.

## Privacy

- No accounts, no ads, no tracking.
- Your illness never reaches the server. It travels after the `#` in a link, which browsers keep to themselves.
- Private links are stored scrambled. Not even the database can open one.
- Notifications never mention an illness, a job or how bad the day is.
- Bad days are deleted after 30 days. **Erase everything** removes the whole group at once.

## Under the hood

```mermaid
flowchart TB
  you["Your phone"] -- "press" --> api
  subgraph cf ["Cloudflare"]
    api["Worker<br>all the rules"] <--> db[("D1<br>groups")]
    timer["Every minute"] --> api
  end
  api -- "notification" --> people["Your people's phones"]
  people -- "I've got it" --> api
  you -. "WhatsApp or text, from your own phone" .-> people

  classDef gold fill:#ffb11f,stroke:#2b0f2e,color:#2b0f2e
  classDef sky fill:#86cbff,stroke:#2b0f2e,color:#2b0f2e
  classDef mint fill:#86e5b4,stroke:#2b0f2e,color:#2b0f2e
  classDef lilac fill:#d3b0ff,stroke:#2b0f2e,color:#2b0f2e
  class you gold
  class people sky
  class api,timer mint
  class db lilac
```

React and TypeScript, written with the Next.js App Router and run on Cloudflare Workers by [vinext](https://github.com/cloudflare/vinext). Pages are built once and served as files, so only the API does any work.

| Where | What |
|---|---|
| [`src/lib/circle.ts`](src/lib/circle.ts) | Every rule: who is asked, who sees what, what ends when |
| [`src/lib/lessons.ts`](src/lib/lessons.ts) | The eight lessons and their sources |
| [`src/lib/hello.ts`](src/lib/hello.ts) | The year of hellos |
| [`src/server/`](src/server) | Keys, storage and notifications |
| [`src/app/`](src/app), [`src/components/`](src/components) | What people see |
| [`worker/`](worker), [`migrations/`](migrations) | The Worker, its timer and the database |

### Run it

You need Node 22.18 or newer.

```bash
npm install
npm run db      # makes a local database
npm run build
npm start       # http://localhost:3111
```

### Test it

```bash
npm test              # the rules, on a real SQLite database
npm run typecheck
npm run test:story    # four people, four Chromes, one bad day
```

The story needs the site running. Give it an address to test somewhere else: `node e2e/story.mjs https://example.com`.

### Put your own online

```bash
npx cf auth login
npx cf d1 create --name mindwell
```

Put the new database's id in [`cloudflare.config.ts`](cloudflare.config.ts), then:

```bash
npx cf d1 migrations apply <database-id>
npm run deploy
```

## What's next

- [ ] A clinician reviews the lessons and the jobs
- [ ] Five pairs of real people use it for two weeks, and we ask one question: did somebody show up?
- [ ] Notifications tested on more phones. On an iPhone they work only once MindWell is on the home screen

Know one of these illnesses from the inside, or treat them? [Open an issue](https://github.com/patelhashilkumar/mentalhealth/issues). Corrections to the lessons matter most.
