# MindWell

On a good day you choose your people and give each one a job. On a bad day you press one button, and each of them gets one clear thing to do.

![Mum, Arjun and Dev have all answered, and their names fill the screen.](docs/assets/screenshot.png)

## Run it

```
npm install
npm run build
npm run start -- -p 3111
```

Open http://localhost:3111. To try it with a phone, open this computer's network address instead (for example `http://192.168.1.20:3111`) on both, on the same Wi-Fi, and set up your people from that address.

`npm test` checks the rules. `npm run typecheck` checks the types.

## Where things are

| Path | What it is |
|---|---|
| `src/lib/circle.ts` | Every rule: who is asked, who sees what, what ends when |
| `src/lib/jobs.ts` | The jobs and their words |
| `src/lib/lessons.ts` | The eight lessons and their sources |
| `src/lib/hello.ts` | The year of hellos |
| `src/server/` | Keys, storage and notifications |
| `src/app/now` | The button and the wall |
| `src/app/setup` | Choosing people |
| `src/components/helper.tsx` | Everything a helper sees |

## Going online

1. In the Firebase console, create a Firestore database for the project, then publish the rules: `firebase deploy --only firestore:rules`. They block every browser; only the site's server can read the data.
2. Put your own address in `MINDWELL_CONTACT` in `apphosting.yaml`, and create the `MINDWELL_SWEEP_KEY` secret.
3. Deploy with App Hosting. The app switches to Firestore by itself.
4. In Cloud Scheduler, call `POST /api/sweep` every 5 minutes with the header `Authorization: Bearer <the secret>`. This brings in the next person when nobody answers, and sends the hello nudges.

On your own computer, groups are saved in `.data/` and a timer does the job of the scheduler.

`FIRESTORE_EMULATOR_HOST=127.0.0.1:8787 node --test src/server/shared.test.ts` runs the storage tests against the Firestore emulator.

## Before the public uses it

- **A qualified clinician must review `src/lib/lessons.ts` and `src/lib/jobs.ts`.** The lessons summarise official guidance, with links, but nobody qualified has checked them yet.
- **Try it with a few real pairs of people** for two weeks. Ask one question: did somebody show up?
- **Test notifications on real phones.** On an iPhone they work only after MindWell is added to the home screen.

MindWell is new and untested by researchers. It is not an emergency service and does not replace treatment. The plan and its sources are in `docs/superpowers/specs/2026-12-23-mindwell-people-plan.md`.
