# GridWatch GH — Frontend

A responsive community power-outage reporting and backup-planning interface for Ghana. Built with HTML, CSS and vanilla JavaScript.

## Features
- Community power-status feed with city/neighbourhood, status and recency filters.
- Standard user registration, login, profile editing and permanent account deletion with confirmation.
- One-time first-administrator setup; subsequent attempts are rejected by the backend.
- Power-status reporting, duplicate-safe report confirmations and neighbourhood summaries.
- Published community advisories and energy tips with category filtering and saved bookmarks.
- Admin dashboard for report verification/removal/restoration, advisory publishing/editing and platform metrics.
- Responsive layout for desktop and mobile.

## Local setup
1. Clone this repository.
2. Open `js/config.js` and set `API_BASE_URL` to your backend API URL, including the `/api` suffix.
3. Install and run the backend with PostgreSQL (follow the backend repository README).
4. Serve this folder with a local static server, such as VS Code Live Server.
5. Open the local server URL in your browser.

## First-administrator registration — teacher setup

**This is a one-time setup step. The teacher/lecturer evaluating the project should be the first person to register as an administrator.**

1. The project owner sends the live website link directly to the teacher: https://kofinanadarkwa.github.io/gridwatch-gh-frontend/
2. The teacher opens the site and clicks **Log in**.
3. In the login dialog, the teacher clicks **Register as admin**.
4. The teacher enters their name, email, password and profile details, then submits the form.
5. If no administrator exists yet, the backend creates the first admin account and signs the teacher in. The **Admin** navigation item and dashboard should appear.
6. For future visits, the teacher uses **Log in** with the same credentials.

**Why only the first person?** The backend permits administrator registration only while the database contains no admin account. Once the first admin is created, further attempts are rejected. Ordinary **Create an account** registration always creates a standard user. A PostgreSQL transaction advisory lock prevents simultaneous requests from both claiming first-admin access.

**Setup caution:** before the first admin is created, anyone who can reach the public registration route could attempt to register first. Share the website link directly with the intended teacher and avoid public distribution until setup is complete. The endpoint is rate-limited and closes automatically after the first administrator is created.

## Deployment
- Frontend hosting: GitHub Pages, deployed from the `main` branch root.
- Live frontend: https://kofinanadarkwa.github.io/gridwatch-gh-frontend/
- Backend API: https://gridwatch-gh-backend-z326.onrender.com/api
- Backend health endpoint: https://gridwatch-gh-backend-z326.onrender.com/api/health

## AI accountability and attribution
Complete this section truthfully before submission. Record any AI tool used, the task it assisted with, what you personally changed or tested, and a 2–3 sentence reflection on a bug or design decision you resolved. Do not claim tests you did not perform. You are responsible for understanding and verifying every submitted line of code.

## Submission checklist
- [ ] Registration, login, profile editing and standard-user account deletion.
- [ ] Create, search and filter outage reports; confirm reports.
- [ ] Neighbourhood power summaries and community advisories.
- [ ] Filter and bookmark energy tips.
- [ ] First-admin setup and admin dashboard moderation/metrics.
- [ ] Test responsive layout on desktop and mobile.
- [ ] Verify the deployed frontend and backend links.
