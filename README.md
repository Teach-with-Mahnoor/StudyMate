# StudyMate
Needs Node.js 20 or newer.

## Run
1. `npm install`
2. Copy `.env.example` to `.env` and add your key from Google AI Studio.
3. `npm run dev`, then open the address shown.

`npm run build` type-checks and builds.

## Deploy on Vercel
Import the repository (Vite preset) and add `GEMINI_API_KEY` under Environment Variables.

## Structure (matches the SAD)
- `src/pages`, `src/components`, `App.tsx`: presentation layer
- `src/services`: feature logic (timer uses the Strategy pattern)
- `src/data`: LocalStorageRepository
- `api`, `server`: backend proxy

## Manual tests
| Test | Expected |
|---|---|
| Add, edit, delete in each section, then reload | Changes persist |
| Save an empty form | Error message |
| Change a task's status | Dashboard updates |
| Timer: start, pause, resume, stop | Time counts into Reports |
| Pomodoro for 25 minutes | Break of 5 minutes is offered |
| Reminder one minute ahead | Banner, plus notification if allowed |
| Daily goal after studying | Progress and streak update |
| Ask AI offline | Error message, app keeps working |
| Narrow window, dark mode | Layout adapts |

## Visual theme
Animations live in `src/index.css` and `src/components/Effects.tsx`. They need no extra packages.
No lock file is included yet: `npm install` creates `package-lock.json`.
