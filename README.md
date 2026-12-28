# Shree Siddhivinayak Earthmovers

A construction equipment rental website and owner dashboard for Shree Siddhivinayak Earthmovers in Sagar, Madhya Pradesh.

**Live website:** [Open the website](https://shree-siddhivinayak-earthmovers-dashboard.onrender.com/)  
**Owner dashboard:** [Owner login](https://shree-siddhivinayak-earthmovers-dashboard.onrender.com/#/owner)

## Features

- Browse equipment and project photos
- Submit rental enquiries
- Owner login and enquiry management
- Manage equipment listings and project photos
- Track transit mixer availability and booking history

## Technology

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, CSS, Lucide icons |
| Backend | Node.js, Express |
| Database | PostgreSQL |
| Authentication | Argon2 password hashing, server-side sessions |
| Hosting | Render web service, Netlify Database |
| Source control | GitHub |

## Run locally

### Requirements

- Node.js and npm
- A PostgreSQL database

### 1. Install dependencies

Clone the repository and open the project folder.

```bash
git clone https://github.com/akshaychaturvedi01/shree-siddhivinayak-earthmovers-dashboard.git
cd shree-siddhivinayak-earthmovers-dashboard
npm ci
```

### 2. Configure environment variables

Create a file named `.env` in the project root. Use your own values for the placeholders below.

```dotenv
DATABASE_URL=your_postgresql_connection_string
SESSION_SECRET=your_random_secret_at_least_32_characters
```

Generate a random session secret locally with `openssl rand -hex 32`. Keep the file private and never commit it.

### 3. Initialize the database

```bash
npm run db:setup
```

This applies the initial schema to the configured database. Use a separate development database for local testing and back up existing data before making changes.

To create the initial owner account, set `OWNER_PASSWORD` privately in your terminal and run `node server/create-owner.js`. The username is `owner`. The password must be at least 10 characters. Remove the environment variable afterward. The script refuses to create a duplicate account.

To reset an existing owner's password, run `node server/reset-owner.js` and follow the hidden password prompts. This signs out existing owner sessions.

### 4. Start the website

In one terminal, start the backend.

```bash
npm start
```

In a second terminal, start the frontend.

```bash
npm run dev
```

Open the local address printed by Vite, usually `http://localhost:5173`. The backend defaults to port 5001.

## Deploy on Render

The production Express server serves the built frontend and API from the same address.

1. Connect this GitHub repository to a Render **Web Service**.
2. Set the build command to `npm ci && npm run build`.
3. Set the start command to `npm start`.
4. Set the environment variables in Render.

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Private PostgreSQL connection string |
| `SESSION_SECRET` | Private random value of at least 32 characters |
| `PUBLIC_ORIGIN` | Exact public HTTPS URL, or leave unset to use Render's external URL |

Initialize the hosted database with `npm run db:setup` from a trusted environment using its connection string. Create the owner account once if it does not already exist. Never put credentials in GitHub.

The live Render service uses the PostgreSQL database hosted by Netlify. Keep that database active unless you have migrated and verified the data elsewhere.

Visit `/api/health` on the deployed site to check the backend and database connection. Test owner login and a test enquiry after deployment.

## Project structure

```text
src/                 React frontend and styles
src/assets/          Website logo
server/              Express API, authentication and database scripts
server/schema.sql    Initial PostgreSQL schema
netlify/functions/   Optional Netlify API adapter
netlify.toml         Optional Netlify deployment configuration
```

## Security

- Keep `.env`, database exports, passwords and session secrets private.
- Use a strong owner password and enable GitHub two-factor authentication.
- Store database backups securely and test recovery.
- Use HTTPS in production and keep dependencies updated.

Additional deployment notes are in [DEPLOYMENT.md](DEPLOYMENT.md) and [NETLIFY_SETUP.md](NETLIFY_SETUP.md).
