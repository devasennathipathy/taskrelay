# TaskRelay - Demo Walkthrough (plain English)

## Run it
1. `cd server` -> copy `.env.example` to `.env`, fill `MONGO_URI`, `JWT_SECRET`, API keys.
2. `npm install`, `npm run seed`, `npm run dev` (API on port 5000).
3. New terminal: `cd client`, `npm install`, `npm run dev` (open http://localhost:5173).

Logins (after seed): `teacher@taskrelay.com` / `password123`, `parent@taskrelay.com` / `password123`, student PIN `1234`.

## Demo script (5 minutes)
1. Teacher: click **Assign tasks**, pick Rahul, add a few tasks, send.
2. Parent: tasks appear in **Incoming teacher tasks**. **Split** one big task, **Release next 2**.
3. Parent: **Switch to Student Mode**, enter PIN 1234.
4. Student: Start / Pause / Done on a task, add a note, tick the checkbox, edit, delete. Watch the progress bar and streak.
5. Exit student mode. Parent sees completed tasks, minutes taken and notes.
6. Parent chat: type `Rahul 2 task mudichitan, baaki naalaikku pannuvan`. Send.
7. Teacher: open the **AI summaries** feed, see the card with the provider badge. Click "View raw message".
8. Failover proof: in parent chat set **Test AI Failover** to "Groq fails" (badge turns Gemini), then "Groq + Gemini fail" (badge NVIDIA, or Rule-based if no key).

## Architecture: MVC + Service Layer
```
Request -> routes/ -> middleware/ (JWT + role) -> controllers/ -> services/ -> models/ -> MongoDB
```
- **routes**: which URL goes to which controller, and which roles may call it.
- **middleware**: `protect` checks the JWT; `restrict(['parent'])` checks the role.
- **controllers**: read the request, call one service, send the response. No business logic.
- **services**: the real logic (task timer, stats, AI calls, auth).
- **models**: Mongoose schemas only.
- **config**: database connection.

## SRP (Single Responsibility)
- `taskController.js` only handles HTTP; `taskService.js` only handles task rules.
- `aiService.js` is the only file that knows about AI providers.
- `client/src/services/api.js` is the only file that calls the backend.

## DRY (Don't Repeat Yourself)
- `callProvider()` is one function used for Groq, Gemini and NVIDIA (all OpenAI-compatible).
- `asyncHandler` wraps every controller instead of try/catch in each.
- `computeStats()` feeds both the dashboards and the AI summary.
- CSS classes `card`, `input`, `btn-*` and the `Modal`, `DashboardLayout`, `StatusBadge` components are reused everywhere.

## Roles and the Student PIN
Only two accounts exist: teacher and parent. The student has no account. The parent document stores `studentName` and a bcrypt-hashed 4-digit `studentPin`. Entering the PIN (inside the Parent dashboard, or via the "Student PIN" tab on Login with parent email + PIN) returns a JWT with role `student`, tied to the parent's id. The server only returns tasks the parent already released to that student.

## Task flow (status field)
`pending_parent` (teacher assigned) -> `assigned_student` (parent released) -> `in_progress` (timer running) -> `completed`.
Timer: Start stores `lastResumedAt`; Pause adds the elapsed seconds to `accumulatedSeconds`; Done sets `endTime` and `durationMinutes`.

## AI failover (server/services/aiService.js)
1. Groq `llama-3.3-70b-versatile`
2. Gemini `gemini-2.5-flash`
3. NVIDIA `nvidia/llama-3.1-nemotron-70b-instruct`
4. Rule-based summary built from MongoDB stats (app never crashes)

The loop tries each provider; on error or missing key it moves to the next. Real numbers (completed, pending, average minutes, overdue) always come from MongoDB and are passed to the AI, which only writes the wording and translates the parent's message. The badge on each summary shows which provider answered. `simulateFailure` forces providers to fail for the live demo.

## Demo-day API keys
Use one account's keys while developing. For the final demo create a fresh Groq/Gemini account and swap the keys in `server/.env` (and in Render's environment variables if deployed).

## Deploy
- Server on Render: root `server`, start `npm start`, add env vars from `.env.example` (set `CLIENT_URL` to your Vercel URL).
- Client on Vercel/Netlify: root `client`, build `npm run build`, output `dist`, env `VITE_API_URL=https://<render-app>.onrender.com/api`.
- `.env` is in `.gitignore`.
