# GridWatch GH — Frontend

A responsive community power outage and backup-planning interface for Ghana. Built with HTML, CSS and vanilla JavaScript.

## Features
- Community power status feed with area, status and recency filters.
- Standard user registration, login and profile editing.
- Admin registration from the login dialog using a server-verified registration code.
- Power status reporting and report confirmations.
- Neighbourhood power summaries and published community advisories.
- Energy tips with category filtering and saved bookmarks.
- Admin dashboard for report moderation, advisory publishing and platform metrics.
- Responsive layout for mobile and desktop.

## Local setup
1. Clone this repository.
2. Open `js/config.js` and set `API_BASE_URL` to your backend API URL.
3. Run the backend and PostgreSQL database (see the backend repository README).
4. Configure `ADMIN_REGISTRATION_CODE` on the backend. The code must never be placed in this frontend repository.
5. Serve this folder using a local static server, for example VS Code Live Server.
6. Open the local server URL in your browser.

## Register as an administrator
1. Ask the project owner for the admin registration code.
2. On the website, click **Log in**.
3. Choose **Register as admin** in the sign-in dialog.
4. Enter your name, email, password, profile details and the registration code.
5. After successful registration, you are signed in. The **Admin** navigation link and dashboard should appear.

The normal **Join community** form creates a standard user account only. The admin code is validated by the backend and is not stored in this frontend. For this assignment, the project owner should share the code privately with the lecturer.

## Deployment
- Frontend: GitHub Pages, deployed from the `main` branch root.
- Live frontend: https://kofinanadarkwa.github.io/gridwatch-gh-frontend/
- Backend API: https://gridwatch-gh-backend-z326.onrender.com/api
- Backend health check: https://gridwatch-gh-backend-z326.onrender.com/api/health

## AI accountability and attribution
Complete this section truthfully before submission. Record any AI tool used, the task it assisted with, what you personally changed or tested, and a 2–3 sentence reflection on a bug or design decision you resolved. Do not claim tests you did not perform. You are responsible for understanding and verifying every submitted line of code.

## Feature checklist
- [ ] Registration, login and profile editing.
- [ ] Create, search and filter outage reports.
- [ ] Neighbourhood power summaries and community advisories.
- [ ] Confirm recent reports.
- [ ] Filter and bookmark safety/energy tips.
- [ ] Admin registration and dashboard moderation/metrics.
- [ ] Responsive layout tested on desktop and mobile.
- [ ] Deployed frontend and backend links verified.
