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


**Setup caution:** before the first admin is created, anyone who can reach the public registration route could attempt to register first. The endpoint is rate-limited and closes automatically after the first administrator is created.

## Deployment
- Frontend hosting: GitHub Pages, deployed from the `main` branch root.
- Live frontend: https://kofinanadarkwa.github.io/gridwatch-gh-frontend/
- Backend API: https://gridwatch-gh-backend-z326.onrender.com/api
- Backend health endpoint: https://gridwatch-gh-backend-z326.onrender.com/api/health

## AI accountability and attribution
I used Chatgpt for almost every thing but I am the one that tested every single little thing. I didn't use any other AI tool.

## Submission checklist
- [ ] Registration, login, profile editing and standard-user account deletion.
- [ ] Create, search and filter outage reports; confirm reports.
- [ ] Neighbourhood power summaries and community advisories.
- [ ] Filter and bookmark energy tips.
- [ ] First-admin setup and admin dashboard moderation/metrics.
- [ ] Test responsive layout on desktop and mobile.
- [ ] Verify the deployed frontend and backend links.

## GridWatch Admin Credentials:

email: nana.darkwa@acity.edu.gh

username: guyhd

full name: Nana

City: Accra

Neighbourhood: Madina

password: 67899swe

Backup setup: None
