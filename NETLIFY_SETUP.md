# Netlify setup

The frontend uses hash links for navigation. The /api/* rewrite runs the Express app in a Netlify Function. A hosted PostgreSQL database is required for live data and owner access.

## Configure the existing Netlify project

1. Connect the project to the GitHub repository and deploy this update from the production branch.
2. Use build command `npm run build` and publish directory `dist`. The included netlify.toml specifies these settings.
3. In Project configuration → Environment variables, set the following values for production and Functions.
   - `NODE_ENV` = `production`
   - `DATABASE_URL` = the connection string from your hosted PostgreSQL provider
   - `SESSION_SECRET` = a new random secret of at least 32 characters (for example, generate one locally with `openssl rand -hex 32`)
   - `PUBLIC_ORIGIN` = `https://shreesiddhivinayakearthmoversdashboard.netlify.app` (change this if you use a different domain)
4. Initialize the hosted database once with `npm run db:setup`, supplying its DATABASE_URL privately in your terminal. Back up existing data first if this database already contains business records.
5. Create the owner account once with `node server/create-owner.js`, supplying DATABASE_URL and OWNER_PASSWORD privately in the terminal. The password must be at least 10 characters. Remove OWNER_PASSWORD from the terminal environment afterward. The script refuses duplicate usernames.
6. Redeploy on Netlify. Open `/api/health` on the website. It should return JSON with `Backend and database connected`. Then test owner login and a test enquiry.

Never commit .env, connection strings, passwords or secrets. The function needs a hosted database reachable from Netlify. Local PostgreSQL on your Mac cannot be reached using localhost from Netlify.

If the database is unavailable, public pages show labeled sample catalogue and gallery content. Enquiries and owner login require the online backend. Replace example gallery items with real project photos through the owner dashboard after setup.
