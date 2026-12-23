# MindWell

On a good day you choose your people and give each one a job. On a bad day you press one button, and each of them gets one clear thing to do.

![Mum and Arjun have answered and their names are lit up. Dev has not answered yet.](docs/assets/screenshot.jpg)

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
| `src/server/` | Keys and storage |
| `src/app/now` | The button and the wall |
| `src/app/setup` | Choosing people |
| `src/components/helper.tsx` | Everything a helper sees |

## Before it goes online

- **Storage.** Groups are saved in `.data/` on this computer. Hosting services wipe their disks, so the app refuses to run there until a database is connected.
- **Messages** are sent by the person from their own WhatsApp or texts. The site sends nothing itself.
- **A qualified clinician must review the advice** before the public uses it.

MindWell is new and untested by researchers. It is not an emergency service and does not replace treatment. The plan and its sources are in `docs/superpowers/specs/2026-12-23-mindwell-people-plan.md`.
