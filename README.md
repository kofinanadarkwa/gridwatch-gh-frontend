# GridWatch GH — Frontend

A responsive community power outage and backup-planning interface for Ghana. Built with HTML, CSS and vanilla JavaScript.

## Features
- Community power status feed with area, status and recency filters.
- Standard user registration, login and profile editing.
- First-administrator setup from the login dialog; later admin setup attempts are blocked by the backend.
- Power status reporting and report confirmations.
- Neighbourhood power summaries and published community advisories.
- Energy tips with category filtering and saved bookmarks.
- Admin dashboard for report moderation, advisory publishing and platform metrics.
- Responsive layout for mobile and desktop.

## Local setup
1. Clone this repository.
2. Open `js/config.js` and set `API_BASE_URL` to your backend API URL.
3. Run the backend and PostgreSQL database (see the backend repository README).
5. Serve this folder using a local static server, for example VS Code Live Server.
6. Open the local server URL in your browser.

## Register as the first administrator

1. Open the website and click **Log in**.
2. Choose **Register as admin** in the sign-in dialog.
3. Enter the intended administrator's name, email, password and profile details. No code or private message is required.
4. The backend creates an administrator only if no admin account exists yet. After the first admin is created, this setup option will no longer work; the administrator should use the normal **Log in** form.

The first-admin setup is open until someone completes it. The project owner should coordinate with the lecturer to ensure the intended person creates the first admin account soon after deployment.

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
