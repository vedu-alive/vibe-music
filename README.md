# Vibe Music

[![Deployed on Render](https://img.shields.io/badge/Render-live-46E3B7?logo=render&logoColor=white)](https://vibe-music-1smc.onrender.com)

**Live demo: [vibe-music-1smc.onrender.com](https://vibe-music-1smc.onrender.com)**

A music streaming app where you listen together: see what your friends are playing in real time, chat with
them, and jump on a voice or video call. Built with **React + TypeScript** on the front and **Express + Socket.IO +
MongoDB** on the back.

> The demo runs on Render's free tier and sleeps when idle. The first visit after a while can take about
> 30–60 seconds to load.

## Screenshots

| Home: featured album and quick picks | Album page with the track list |
| :---: | :---: |
| ![Home page with a featured album banner, quick picks and the player bar](docs/screenshots/home.png) | ![Devotional Songs album page with play and shuffle buttons and five tracks](docs/screenshots/album.png) |

**Browse:** the whole catalogue, with search and "Play all".

![Browse page listing all songs with a search box](docs/screenshots/browse.png)

## Features

- **Music player**: play, pause, seek, volume (remembered between visits), shuffle, repeat off / all / one, and
  an "Up next" queue. "Previous" restarts the song if it has played for more than 3 seconds.
- **Friend activity**: a live panel shows who is online and what each friend is listening to, updated over
  Socket.IO as they press play.
- **Real-time chat**: one-to-one messages, saved in MongoDB and delivered instantly to every tab the person has
  open.
- **Unread messages and notifications**: an unread count on the Messages menu item and on each friend, an in-app pop-up with a
  chime, and optional browser notifications when the tab is in the background.
- **Voice and video calls**: peer-to-peer WebRTC calls with ringing, accept / decline, mute, camera off, full screen and hang-up.
  Incoming calls ring on every page, and a 30-second ring timeout ends unanswered calls.
- **Browse and search**: every song in one place, filtered by title or artist.
- **Admin dashboard**: upload songs and albums to Cloudinary (song length is read from the audio file), delete
  them, and see totals for songs, albums, artists and users.
- **Google sign-in** with Clerk.
- **Design**: dark theme with a saffron accent, frosted-glass panels, a background glow that takes its colour
  from the playing song's cover, and animated "now playing" indicators. Works on desktop and tablet, and
  respects the system's reduce-motion setting.

## Security

| # | Protection | Stops | How |
|---|---|---|---|
| 1 | Verified identity on every request | forged requests | Clerk session token checked by `clerkMiddleware`; a fresh token is fetched for each API call |
| 2 | Authenticated sockets | impersonating someone in chat or calls | the socket handshake verifies the Clerk token; the sender id comes from the token, never from the message |
| 3 | Admin checked on the server | non-admins changing the catalogue | `requireAdmin` compares the signed-in user's email with `ADMIN_EMAIL` on every admin route |
| 4 | Input limits | oversized uploads and messages | 10 MB upload cap, 2,000-character messages, 200-character activity strings |
| 5 | Temp-file cleanup | disk filling up | an hourly cron job deletes upload temp files older than an hour |
| 6 | Quiet errors in production | leaking internals | 500 responses return a generic message when `NODE_ENV=production` |

## Architecture

```mermaid
flowchart LR
    U(["👤 Listener<br/>browser"]) --> FE

    subgraph FE["React SPA · frontend/ (Vite)"]
        direction TB
        UI["Pages<br/>Home · Album · Browse · Chat · Admin"]
        ST["Zustand stores<br/>player · music · chat · call · auth"]
        AU["Audio element"]
        UI <--> ST --> AU
    end

    FE -- "REST /api + Bearer token" --> API
    FE <-- "Socket.IO<br/>presence · chat · call signalling" --> IO

    subgraph BE["Express server · backend/"]
        direction TB
        API["Routes<br/>songs · albums · users · admin · stats · auth"]
        IO["Socket.IO<br/>rooms per user id"]
        STATIC["Static files<br/>built SPA + audio"]
    end

    API --> DB[("MongoDB Atlas<br/>songs · albums · users · messages")]
    IO --> DB
    API --> CL["Cloudinary<br/>uploaded audio + artwork"]
    API -. "verify session" .-> CK["Clerk"]
    IO -. "verify token" .-> CK

    FE <-. "WebRTC media<br/>peer to peer" .-> FE2(["👤 Friend's browser"])
```

In production one Render web service runs everything: Express serves the API, Socket.IO and the built React app
from the same address, so there is no CORS setup to manage.

### Call signalling

```mermaid
sequenceDiagram
    participant A as Caller
    participant S as Socket.IO server
    participant B as Callee
    A->>A: getUserMedia, createOffer
    A->>S: call:offer {to, offer}
    S->>B: call:incoming {from, fromName, offer}
    Note over B: rings (30 s timeout)
    B->>B: accept → getUserMedia, createAnswer
    B->>S: call:answer {to, answer}
    S->>A: call:answered {answer}
    A-->>B: call:ice-candidate (both ways, relayed by S)
    A--)B: media flows peer to peer
    A->>S: call:end
    S->>B: call:ended
```

| Piece | Why it exists |
| --- | --- |
| Rooms per user id | Every socket joins a room named after the Clerk user id, so a message or call reaches all of a person's tabs and "online" means "has at least one tab open". |
| Token-verified handshake | Chat and calls trust the server's view of who is connected, so nobody can send messages as someone else. |
| Buffered ICE candidates | Candidates can arrive before the offer or answer is applied; they are queued and added once the remote description is set. |
| Busy / offline replies | The server answers `call:unavailable` when the callee is offline or already on a call, instead of leaving the caller waiting. |
| Shared `<audio>` element | One element lives in the layout; the player store and controls share it, so playback continues while you move between pages. |
| Activity broadcast | Each play, pause and track change emits `update_activity`, which drives the friend-activity panel for everyone. |

## API

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | public | Health check; returns 503 when the database is unreachable |
| GET | `/api/songs/featured` · `/made-for-you` · `/trending` | public | Six random songs for each home section |
| GET | `/api/songs/all` | public | Full catalogue for Browse |
| GET | `/api/albums` · `/api/albums/:id` | public | Albums, and one album with its songs |
| POST | `/api/auth/callback` | signed in | Create or update the user after sign-in |
| GET | `/api/users` · `/api/users/messages/:userId` | signed in | Other users, and the conversation with one of them |
| GET | `/api/admin/check` | signed in | Whether the current user is the admin |
| GET | `/api/songs` · `/api/stats` | admin | All songs (admin table) and dashboard totals |
| POST · DELETE | `/api/admin/songs` · `/api/admin/albums` | admin | Upload or delete songs and albums |

## Run locally

Needs Node.js 20+, a MongoDB database (local or Atlas), a Clerk application with Google sign-in, and a
Cloudinary account for admin uploads.

```bash
git clone https://github.com/vedu-alive/vibe-music.git && cd vibe-music
npm install --prefix backend && npm install --prefix frontend
cp backend/.env.example backend/.env       # fill in MongoDB, Clerk, Cloudinary, ADMIN_EMAIL
cp frontend/.env.example frontend/.env     # fill in VITE_CLERK_PUBLISHABLE_KEY
npm run seed --prefix backend              # adds the Devotional Songs album
npm run dev                                # backend on :9000, frontend on :5173
```

Open http://localhost:5173. Sign in with the Google account whose email matches `ADMIN_EMAIL` to see the
**Dashboard** button.

The seed script deletes all existing songs and albums before inserting the sample album.

## Deploy (Render, free)

The repo includes a [`render.yaml`](render.yaml) Blueprint.

1. In the [Render dashboard](https://dashboard.render.com): **New** → **Blueprint** → connect this repository.
2. Fill in the secret values Render asks for (the same variables as in the two `.env` files).
3. **Apply**. Render runs `npm run build` (installs both apps and builds the frontend) and `npm start`.

In MongoDB Atlas, allow access from anywhere (`0.0.0.0/0`) under **Network Access**, because Render's outbound
addresses change. Every push to `main` redeploys automatically.

## Configuration

**Backend** (`backend/.env`)

| Variable | Default | Purpose |
|---|---|---|
| `MONGODB_URI` | (none) | MongoDB connection string (required) |
| `CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY` | (none) | Clerk keys for verifying sessions (required) |
| `ADMIN_EMAIL` | (none) | Email of the account allowed into the admin dashboard |
| `CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | (none) | Cloudinary account for uploaded audio and artwork |
| `PORT` | `9000` | Port the server listens on (Render sets this itself) |
| `NODE_ENV` | (none) | `production` serves the built frontend and hides internal error messages |
| `CLIENT_URL` | `http://localhost:5173` | Allowed origin for CORS and Socket.IO in development |

**Frontend** (`frontend/.env`, read at build time)

| Variable | Default | Purpose |
|---|---|---|
| `VITE_CLERK_PUBLISHABLE_KEY` | (none) | Clerk publishable key (required) |
| `VITE_TURN_URL` / `VITE_TURN_USERNAME` / `VITE_TURN_CREDENTIAL` | (none) | Optional TURN server for calls; without it, calls use public STUN servers and may not connect between some strict networks |

## Tech stack

**Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Radix UI (shadcn/ui), Zustand, React Router, Socket.IO
client, Clerk React, Fraunces and Plus Jakarta Sans fonts.
**Backend:** Node.js, Express, Socket.IO, MongoDB with Mongoose, Clerk Express, Cloudinary,
express-fileupload, node-cron.
