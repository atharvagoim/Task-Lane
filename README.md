# Tasklane

A personal to-do app with AI built in. Describe a task in your own words, see what is due, and ask AI for help with any task. Each user can see and change only their own tasks.

deployed App: https://task-lane-two.vercel.app

![Tasklane dashboard on a laptop](screenshots/dashboard.png)

## Features

**Tasks**
- Add, edit, complete, reopen and delete tasks, each with a title, description, priority and due date
- Filter by pending, completed, overdue or upcoming, by priority or by day, and search
- Progress chart, sliding week strip and month calendar
- **Urgent tasks:** the bell (a side panel on laptops) lists tasks that are overdue or due within 24 hours
- **Stuck-task help:** after a task is postponed 3 times, its edit form asks what is in the way and suggests a fix

**AI (optional)**
- **Quick add:** type something like `DBMS revision friday 6pm high` and AI fills in the title, details, due date and priority. Without AI, a built-in reader handles short notes. Press Add with an empty box to fill in the form yourself.
- **Voice input:** dictate a task with the mic button. It keeps listening through pauses, and stops when you press it again or after 20 seconds of silence.
- **Ask AI:** chat about any task to understand it, plan it or find resources. Each task keeps its own chat.
- **Descriptions:** AI can write a task's description from its title, or improve yours, with Undo.

**Account**
- Sign up, log in and log out, with an optional birth date
- Edit your name, email, photo and password
- Dark mode, and separate layouts for phones and laptops

### What is sent to AI

| Feature | Sent |
|---|---|
| Quick add | The note you typed and your local time |
| Descriptions | The title and description in the form |
| Ask AI | Your question, the recent chat, and that task's title, description, priority and due date |

Nothing is sent until you use one of these features. On Groq with a gpt-oss model, the AI decides by itself when to search the web, and links that did not come from the search are removed.

Voice input uses the browser's speech recognition, which may send audio to the browser's speech service. The mic is hidden in browsers without it.

## Technologies

React (Vite, React Router) · Node.js and Express · MongoDB (Mongoose)

## Setup

You need Node.js 22 or newer, and MongoDB (local or MongoDB Atlas).

```bash
# Backend
cd server
npm install
cp .env.example .env    # then edit .env
npm run dev             # http://localhost:5000

# Frontend (second terminal)
cd client
npm install
npm run dev             # http://localhost:5173
```

Open http://localhost:5173.

No MongoDB installed? Run `npm run dev:memory` in `server` for a temporary database (data is lost on stop). It includes the demo account below.

### Demo account

Run this in `server` to add a demo login with 18 sample tasks to your database:

```bash
npm run seed:demo
```

| Email | Password |
|---|---|
| `demo@example.com` | `tasklane-demo` |

On the login page, "Use demo login" fills these in for you. Run the command again at any time to reset the demo account and its due dates. Other accounts are not changed. Anyone can read this login here, so keep private tasks out of it.

### Environment variables (`server/.env`)

| Name | Required | Purpose |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Random string, at least 32 characters |
| `PORT` | No | API port, default 5000 (the Vite proxy expects 5000) |
| `NODE_ENV` | No | Set to `production` when served over HTTPS |
| `AI_API_KEY` | No | Turns AI features on. Get a Groq key at https://console.groq.com/keys |
| `AI_MODEL` | No | Model name from your provider (needed for AI) |
| `AI_BASE_URL` | No | Any OpenAI-compatible API, default OpenAI |

Never commit `.env`.

### Production

```bash
cd client && npm install && npm run build
cd ../server && npm install && NODE_ENV=production npm start
```

The API then serves the built React app on the same address. Serve it over HTTPS.

### Deploy on Vercel

[vercel.json](vercel.json) deploys both parts as one project on one address: `/api` goes to the server and everything else to the client.

1. In MongoDB Atlas, open Network Access and allow `0.0.0.0/0`, because Vercel has no fixed IP address. Use a strong database password.
2. On Vercel, import this repository and keep the root directory as it is.
3. Add these environment variables: `MONGODB_URI`, `JWT_SECRET` (a new one, not your local one), and `AI_API_KEY`, `AI_BASE_URL` and `AI_MODEL` for AI. Leave out `PORT` and `NODE_ENV`.
4. Deploy.

To try it locally, run `npx vercel dev` in the project folder. On Windows it needs Developer Mode or an administrator terminal. `npm run dev` works without Vercel.

### Tests

```bash
cd server && npm test       # accounts, privacy, tasks, AI
cd ../client && npm test    # quick add, dates, voice, chart, AI answers
```

The first server test run downloads a MongoDB binary.

## Structure

```
client/src/
  pages/          Auth, Tasks, Calendar, Profile (the Settings page)
  components/     Sidebar (laptops), QuickAdd, WeekStrip, AskAi, TaskPreview, TaskEditor, DateTimePicker,
                  Sheet, Confirm, Notifications, TaskDonut, Scene, BirthDate, Avatar, Icon
  styles.css      all styles, light and dark
  api.js          all HTTP calls
  quickAdd.js     built-in note reader, used without AI
  answer.js       formats AI answers
  dictation.js    microphone input
  motion.js       list, highlight and closing animations
server/src/
  routes/         auth, tasks, ai
  models.js       User, Task and Chat
  demo.js         demo account and sample tasks
  http.js         sessions and validation
  provider.js     the only code that calls the AI provider
client/test/, server/test/
```

## How accounts and private tasks work

- Passwords are stored as bcrypt hashes.
- A login creates a signed token in an `httpOnly`, `SameSite=Lax` cookie. Changing the password ends other sessions.
- Changing the email needs the current password, and an email that is already registered is refused.
- Each task has an `owner`, set by the server from the session. It cannot be set from a request.
- Every task query includes the owner. Another user's task returns "404 Not found".
- There is no admin role, sharing or assignment.
- State-changing requests need a custom header as an extra CSRF guard. Login and password routes are rate limited.

## Scaling later

The API keeps sessions out of server memory, so it can run as several copies. Task lists are paginated and indexed by owner, status and due date. Next steps when needed:

- A shared rate-limit store (the current one is per process)
- A job queue (for example BullMQ with Redis) for AI calls and reminders
- A text index or search service in place of the regex search

## Screenshots

| Calendar | Settings |
|---|---|
| ![Month calendar](screenshots/calendar.png) | ![Settings page](screenshots/profile.png) |

| Dark mode | Login |
|---|---|
| ![Dashboard in dark mode](screenshots/dark.png) | ![Login page](screenshots/login.png) |

| Phone: welcome | Phone: tasks | Phone: Ask AI |
|---|---|---|
| ![Welcome screen on a phone](screenshots/phone-welcome.png) | ![Tasks on a phone](screenshots/mobile.png) | ![Ask AI on a phone](screenshots/phone-ask-ai.png) |
