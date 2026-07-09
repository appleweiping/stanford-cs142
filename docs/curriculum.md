# Stanford CS142 — Web Applications: project sequence

Course: **CS142 Web Applications** — Instructor **Mendel Rosenblum**, Stanford University.
Official site: <https://web.stanford.edu/class/cs142/> · Projects: <https://web.stanford.edu/class/cs142/projects.html>

The course is a sequence of eight projects that build up the skills needed to
create the **PhotoApp** photo-sharing single-page application on the MERN stack.
The list below was fetched from the official projects page (see links above).

| # | Project | Focus | Covered by this repo |
|---|---------|-------|----------------------|
| 1 | HTML and CSS | Static markup & styling fundamentals | Foundational (SPA markup/CSS via MUI) |
| 2 | JavaScript Calisthenics | Core JS, prototypes, functional patterns | Foundational (ES modules throughout) |
| 3 | JavaScript and the DOM | DOM manipulation, events | Foundational (React reconciles the DOM) |
| 4 | Page Generation with ReactJS | React components & JSX | ✅ React component tree |
| 5 | Single Page Applications | react-router SPA, model data | ✅ SPA: UserList / UserDetail / UserPhotos |
| 6 | Appserver and Database | Node/Express + MongoDB, REST model API | ✅ Express + Mongoose models & REST API |
| 7 | Sessions and Input | Login/logout sessions, registration, comments, photo upload | ✅ express-session, register, comments, upload |
| 8 | Photo App Sprint | Capstone integration + extra credit (activity feed) | ✅ Full PhotoApp + activity feed |

## What "the PhotoApp" means here

Projects 4–8 culminate in a photo-sharing app where each **user** has a profile
and a set of **photos**, and every photo carries a list of **comments**. This
repository implements that capstone end-to-end as a real MERN application:

- **React SPA frontend** (Project 4/5): a persistent user-list sidebar plus
  routed views for a user's profile and their photos-with-comments, driven by
  `react-router` and Material-UI.
- **Node/Express/MongoDB backend** (Project 6): Mongoose models for users,
  photos (with embedded comments) and activities, exposed through the CS142
  REST API (`/user/list`, `/user/:id`, `/photosOfUser/:id`, …).
- **Sessions & input** (Project 7): cookie-based login/logout with
  `express-session`, new-user registration, add-a-comment, and photo upload via
  `multer`. Passwords are stored as a per-user random salt + scrypt digest
  (an upgrade of the CS142 "salt + SHA-1" scheme — the plaintext is never kept).
- **Photo App Sprint + extra credit** (Project 8): photo upload wired into the
  UI, and an **activity feed** of the five most recent events (register / login /
  logout / upload / comment) across all users.

The three foundational projects (1–3, plain HTML/CSS/DOM/JS warm-ups) are
subsumed by the SPA implementation and are not reproduced as standalone static
pages, since the graded deliverable of the course is the PhotoApp itself.
