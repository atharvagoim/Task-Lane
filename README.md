# Tasklane: a personal to-do app

A multi-user task manager where every user can see and change only their own tasks.

## Features

**Core**
- Register, log in, log out
- Create, view (pop-up preview), edit, delete, complete and reopen tasks
- Title, description, priority and due date/time on every task
- Dashboard with a progress donut chart, and a month calendar
- Pending, completed, overdue and upcoming views, with search, a day filter and a priority filter
- Optional birth date at sign-up
- Profile editing, profile picture, password change and dark mode

**Extras**
- **Urgent tasks:** the bell (or the side panel on laptops) lists tasks that are overdue or due within 24 hours.
- **Stuck-task rescue:** after 3 postponements, asks what is in the way and suggests a fix.
- **Quick add:** press Add with an empty box to fill in the form yourself, or describe a task in your own words, and AI fills in the title, details, due date, priority and time estimate. If AI is off or unavailable, an offline reader handles short notes such as `DBMS revision friday 6pm high`.
- **Voice input:** dictate into quick add with the mic button. It keeps listening through pauses until you stop it, or after 20 seconds of silence. It uses the browser's speech recognition (hidden where unsupported), which may send audio to the browser's speech service.
- **Optional AI:** quick add, and questions about a task.
- **Ask AI:** chat about any task to understand it or find resources. On Groq with a gpt-oss model, the AI decides by itself when to search the web, and links that did not come from the search are removed. Each task keeps its own chat (the last 30 questions) until you start a new one or delete the task.
- **AI descriptions:** the task form can write a description from the title, or improve the one you typed, with Undo.
- **What AI receives:** quick add sends only the note you typed, with your local time. Descriptions send only the title and text in the form. Ask AI sends your questions, the recent chat, and that task's title, details, priority and due date. Nothing is sent until you press Add or ask a question.

## Technologies

React.js (Vite, React Router) · Node.js and Express · MongoDB (Mongoose)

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

No MongoDB installed? Run `npm run dev:memory` in `server` for a temporary database (data is lost on stop).

### Environment variables (`server/.env`)

| Name | Required | Purpose |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Random string, at least 32 characters |
| `PORT` | No | API port, default 5000 (the Vite proxy expects 5000) |
| `NODE_ENV` | No | Set to `production` when served over HTTPS |
| `AI_API_KEY` | No | Turns AI features on |
| `AI_MODEL` | No | Model name from your provider (needed for AI) |
| `AI_BASE_URL` | No | Any OpenAI-compatible API, default OpenAI |

Never commit `.env`.

### Production

```bash
cd client && npm install && npm run build
cd ../server && npm install && NODE_ENV=production npm start
```

The API then serves the built React app on the same address. Serve it over HTTPS.

### Tests

```bash
cd server && npm test    # privacy, auth, tasks, AI, estimates
cd client && npm test    # quick add parser
```

The first server test run downloads a MongoDB binary.

## Structure

```
client/src/
  pages/          Auth, Tasks, Calendar, Profile
  components/     Sidebar (laptops), QuickAdd, WeekStrip, AskAi, TaskPreview, TaskEditor, DateTimePicker,
                  Sheet, Notifications, TaskDonut, Scene, BirthDate, Avatar, Icon
  api.js          all HTTP calls
  quickAdd.js     offline sentence parser
  dictation.js    microphone input
  motion.js       list, highlight and closing animations
server/src/
  routes/         auth, tasks, ai
  models.js       User and Task
  http.js         sessions and validation
  estimate.js     deadline reality check
  provider.js     the only code that calls the AI provider
server/test/      API and unit tests
```

## How accounts and private tasks work

- Passwords are stored as bcrypt hashes.
- A login creates a signed token in an `httpOnly`, `SameSite=Lax` cookie. Changing the password ends other sessions.
- Changing the email needs the current password, and an email that is already registered is refused.
- Each task has an `owner`, set by the server from the session. It cannot be set from a request.
- Every task query includes the owner. Another user's task returns "404 Not found".
- There is no admin role, sharing or assignment.
- State-changing requests need a custom header as an extra CSRF guard. Login and password routes are rate limited.
- AI is off unless a key is set. Quick add and "Ask AI" send directly, and Ask AI sends only the chosen task. Web searches go through the AI provider's search service.

## Scaling later

The API keeps sessions out of server memory, so it can run as several copies. Task lists are paginated and indexed by owner, status and due date. Next steps when needed:

- A shared rate-limit store (the current one is per process)
- A job queue (for example BullMQ with Redis) for AI calls and reminders
- A text index or search service in place of the regex search

## Screenshots

| Dashboard |
|---|
| ![Dashboard](screenshots/dashboard.png) |

| Login | Profile | Phone |
|---|---|---|
| ![Login](screenshots/login.png) | ![Profile](screenshots/profile.png) | ![Phone](screenshots/mobile.png) |
