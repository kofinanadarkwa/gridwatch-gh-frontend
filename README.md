# GridWatch GH — Frontend

A responsive community power outage and backup-planning interface for Ghana. Built with HTML, CSS and vanilla JavaScript.

## Features
- Community power status feed with area, status and recency filters.
- Standard user registration, login, profile editing and permanent account deletion from the profile dialog (with a confirmation prompt).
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
4. Serve this folder using a local static server, for example VS Code Live Server.
6. Open the local server URL in your browser.

## First-administrator registration — teacher setup

**This is a one-time setup step. The teacher/lecturer who will evaluate the project should be the first person to register as an administrator.**

1. The project owner sends the live website link directly to the teacher: https://kofinanadarkwa.github.io/gridwatch-gh-frontend/
2. The teacher opens the site and clicks **Log in**.
3. In the login dialog, the teacher clicks **Register as admin**.
4. The teacher enters their name, email, password and profile details, then submits the form.
5. If no administrator exists yet, the backend creates the first admin account and signs the teacher in. The **Admin** navigation item and dashboard should appear.
6. After that, the teacher should use **Log in** for future visits.

**Why only the first person?** The backend permits admin registration only while the database contains no admin account. Once the first admin is created, later attempts are rejected. Ordinary **Create an account** registration always creates a standard user and cannot be used to gain admin access. A database transaction lock protects the first-admin check from simultaneous registration attempts.

**Keep the link limited during setup:** until the teacher has registered, the first-admin route is open to whoever can reach the website. The project owner should therefore share the URL directly with the teacher only and avoid public posts or wider distribution until setup is complete. Once the teacher has registered, the first-admin route is closed automatically.

## Deployment
- Frontend: GitHub Pages, deployed from the `main` branch root.
- Live frontend: https://kofinanadarkwa.github.io/gridwatch-gh-frontend/
- Backend API: https://gridwatch-gh-backend-z326.onrender.com/api
- Backend health check: https://gridwatch-gh-backend-z326.onrender.com/api/health

## AI accountability and attribution
Complete this section truthfully before submission. Record any AI tool used, the task it assisted with, what you personally changed or tested, and a 2–3 sentence reflection on a bug or design decision you resolved. Do not claim tests you did not perform. You are responsible for understanding and verifying every submitted line of code.

## Feature checklist
- [ ] Registration, login, profile editing and standard-user account deletion.
- [ ] Create, search and filter outage reports.
- [ ] Neighbourhood power summaries and community advisories.
- [ ] Confirm recent reports.
- [ ] Filter and bookmark safety/energy tips.
- [ ] Admin registration and dashboard moderation/metrics.
- [ ] Responsive layout tested on desktop and mobile.
- [ ] Deployed frontend and backend links verified.
