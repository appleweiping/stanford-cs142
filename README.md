# Stanford CS142 — PhotoApp (MERN)

> A full photo-sharing single-page application — an independent, from-scratch
> implementation of the capstone project of
> **CS142 — Web Applications** (Stanford University), part of a
> [csdiy.wiki](https://csdiy.wiki/) full-catalog build.

![status](https://img.shields.io/badge/status-complete-brightgreen)
![stack](https://img.shields.io/badge/stack-MERN-informational)
![tests](https://img.shields.io/badge/tests-38%2F38%20passing-brightgreen)
![license](https://img.shields.io/badge/license-MIT-blue)

## Overview

CS142 (taught by **Mendel Rosenblum**) is a sequence of eight projects that
culminate in the **PhotoApp**: a MERN photo-sharing site where each user has a
profile and photos, and every photo carries a thread of comments. This repo
implements that capstone end-to-end — a **React** single-page frontend talking
to a **Node/Express** REST API backed by **MongoDB/Mongoose**, with cookie
sessions, user registration, photo upload, per-photo comments, and an activity
feed. The full grounded project list is in [`docs/curriculum.md`](docs/curriculum.md).

Everything here actually runs and is verified by automated tests plus a live
end-to-end smoke run and headless-browser screenshots — see **Results** below.

## Results (measured on Windows 11, CPU-only, Node v22.21.1)

| Area | What was verified | Result (measured) |
|---|---|---|
| Backend API tests | Jest + Supertest + in-memory MongoDB (mongod 7.0.24) | **28/28 passing** (5 suites) |
| Frontend component tests | Vitest + React Testing Library (jsdom) | **10/10 passing** (5 suites) |
| Live end-to-end smoke | real HTTP against the booted server | login → list → detail → photos → **upload** → **comment** → activity → logout, all green |
| Production build | `vite build` | **612 modules**, `index.js` 465.88 kB (149.37 kB gzip) |
| Seeded dataset | sample content used by app + tests | 5 users · 6 photos · 8 comments · 19 activities |
| Running-app screenshots | headless Chrome over the built SPA | 3 real PNGs in `results/` |

Total: **38/38 automated tests passing.**

### The running app (real screenshots, `results/`)

| Login | Home + activity feed | User photos + comments |
|---|---|---|
| ![login](results/screenshot-1-login.png) | ![home](results/screenshot-2-home-activity.png) | ![photos](results/screenshot-3-user-photos.png) |

## Implemented features (CS142 Projects 4–8)

- [x] **React SPA** — persistent user-list sidebar + routed views (`react-router`, Material-UI)
- [x] **User list & detail** — `GET /user/list`, `GET /user/:id`
- [x] **User photos with comments** — `GET /photosOfUser/:id` (comment authors populated)
- [x] **Login / logout sessions** — `express-session`, `POST /admin/login`, `POST /admin/logout`, `GET /admin/session`
- [x] **New-user registration** — `POST /user`
- [x] **Add a comment** — `POST /commentsOfPhoto/:photo_id`
- [x] **Photo upload** — `POST /photos/new` (multipart via `multer`), served under `/images`
- [x] **Activity feed** (Project 8 extra credit) — `GET /admin/activities` (5 most recent events)
- [x] **Salted password hashing** — per-user random salt + scrypt digest (plaintext never stored)
- [x] **Auth guard** — every data endpoint returns `401` when not logged in

## Project structure

```
stanford-cs142/
├── backend/                 # Node/Express/MongoDB REST API
│   ├── app.js               # express app factory (exported for tests)
│   ├── server.js            # production entry (connects to real mongod)
│   ├── models/              # User, Photo (+embedded comments), Activity
│   ├── routes/              # admin (auth/feed), user, photo
│   ├── middleware/auth.js   # requireLogin
│   ├── utils/               # password (scrypt), activity recorder
│   ├── db/                  # connect, seed, sample modelData
│   ├── scripts/             # smoke.js (live E2E), screenshot.js (headless)
│   ├── seed-images/         # committed placeholder photos
│   └── __tests__/           # jest + supertest + mongodb-memory-server
├── frontend/                # React SPA (Vite + MUI)
│   └── src/
│       ├── App.jsx          # routing + two-pane layout
│       ├── context/         # AuthContext (session restore)
│       ├── lib/api.js       # axios API layer
│       ├── components/      # TopBar, UserList, UserDetail, UserPhotos,
│       │                    #   LoginRegister, Activities, Welcome
│       └── __tests__/       # vitest + React Testing Library
├── docs/curriculum.md       # grounded CS142 project list
└── results/                 # measured evidence (logs, JSON, screenshots)
```

## How to run

Node.js ≥ 18 required. The test-suite uses `mongodb-memory-server`, so **no
external MongoDB is needed to run the tests, smoke run, or screenshots.**

```bash
# 1. install both packages
npm install --prefix backend
npm install --prefix frontend

# 2. run everything that produces the measured results above
npm test --prefix backend         # 28 API tests (spins up an in-memory mongod)
npm test --prefix frontend        # 10 component tests
node backend/scripts/smoke.js     # live end-to-end HTTP run -> results/smoke.*
npm run build --prefix frontend   # production bundle -> frontend/dist
node backend/scripts/screenshot.js  # headless screenshots -> results/*.png

# 3. run the real app against a local MongoDB
#    (start mongod yourself, or set MONGODB_URL)
npm run seed  --prefix backend    # load the sample users/photos/comments
npm start     --prefix backend    # API on http://localhost:3000 (serves built SPA if present)
npm run dev   --prefix frontend   # Vite dev server on http://localhost:5173 (proxies to :3000)
```

Sample logins (from the seed data): **ava / cs142**, `malik / cs142`, `sofia / cs142`, …

## Verification

- **API correctness** — `results/backend-test.log`: 28 Supertest cases covering
  auth & sessions (login/logout/401 guards), user list/detail/registration,
  photo fetch/upload/comment, and the activity feed. Each suite runs against a
  fresh in-memory MongoDB.
- **Component behaviour** — `results/frontend-test.log`: 10 React Testing
  Library cases (rendering the user list/detail/photos, posting a comment,
  login success/failure, registration validation, activity feed labels).
- **It really runs** — `results/smoke.json` / `results/smoke.log`: a scripted
  client logs in and exercises every endpoint over real HTTP, including a photo
  upload whose bytes are then fetched back from `/images/...`.
- **Build** — `results/frontend-build.log`.
- **Visual proof** — `results/screenshot-1-login.png`,
  `screenshot-2-home-activity.png`, `screenshot-3-user-photos.png`, captured by
  driving a headless system Chrome over the built SPA + seeded backend.

## Tech stack

- **Frontend:** React 18, React Router 6, Material-UI 5 (+ Emotion), Axios, Vite 5
- **Backend:** Node.js, Express 4, Mongoose 8, express-session, Multer, Node `crypto` scrypt
- **Database:** MongoDB (tests/smoke use `mongodb-memory-server`, mongod 7.0.24)
- **Testing:** Jest + Supertest (API), Vitest + React Testing Library + jsdom (UI), puppeteer-core (screenshots)

## Key ideas / what I learned

- Structuring a MERN app so the Express app is a **factory** that binds to
  either a real mongod or an in-memory one — the same code path is tested and shipped.
- Cookie-based **session auth** with `express-session`, and a `requireLogin`
  guard that makes every data route reject anonymous access with `401`.
- Modelling **photos with embedded comments** in Mongoose and populating comment
  authors on read without leaking password material.
- **Salted, one-way password storage** (per-user salt + scrypt) — an upgrade of
  the CS142 salt+SHA-1 scheme with no native build dependencies.
- Handling **multipart photo uploads** with Multer and serving user uploads +
  seed images under one `/images` route.
- Deriving an **activity feed** by recording every state-changing action.
- Testing a full stack for real: Supertest agents that carry the session cookie,
  RTL tests that mock only the network layer, and a headless-browser pass that
  proves the built bundle renders.

## Credits & license

Based on the projects of **CS142: Web Applications** by **Mendel Rosenblum**
(Stanford University) — <https://web.stanford.edu/class/cs142/>. This repository
is an independent educational reimplementation of the PhotoApp capstone; all
course materials and specifications belong to their original authors. No
copyrighted course code, datasets, or images are redistributed — the sample
users, captions, and placeholder photos here are original and fictional.
Original code in this repo is released under the [MIT License](LICENSE).
