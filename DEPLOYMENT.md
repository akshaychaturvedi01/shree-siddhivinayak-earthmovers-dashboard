# Hosting Shree Siddhivinayak Earthmovers

The Express server serves the built website and API from the same address in production. PostgreSQL stores enquiries, owners, fleet, bookings, equipment and projects.

## Test on your Mac first

From the project folder, run:

    npm run db:setup
    npm run build

Restart the backend with `npm start` and keep `npm run dev` running in a second terminal. Test a quote, owner sign-in, mixer history and a gallery photo. The setup command applies the initial migration once and preserves existing rows.

## Render setup

1. Put the project in a private Git repository. Confirm that .env, node_modules, dist, backups and database dumps are excluded. Never commit secrets.
2. Create a PostgreSQL database in Render and copy its internal connection URL for the web service.
3. Create a Node web service from the repository. Use build command `npm ci && npm run build` and start command `npm run db:setup && npm start`.
4. Set environment variables in Render:
   - NODE_ENV=production
   - DATABASE_URL=the database connection URL
   - SESSION_SECRET=a new random secret (generate locally with `openssl rand -hex 32`)
   - PUBLIC_ORIGIN=the exact HTTPS address of the website, without a path (Render's RENDER_EXTERNAL_URL is used if PUBLIC_ORIGIN is unset)
   - TRUST_PROXY_HOPS=the number of trusted proxy hops only after confirming the hosting topology. Secure sessions require Express to recognize HTTPS behind the trusted proxy.
5. Create the owner account once using `node server/create-owner.js` in a trusted server shell with OWNER_PASSWORD supplied privately as an environment variable. Remove that variable afterward. The script creates username owner and refuses duplicates. If restoring an existing database, its owner account already exists.
6. Open the HTTPS address and test customer submission, owner login/logout, fleet edits, booking history and photo uploads.

A fresh hosted database has the initial equipment and seven mixers. It does not automatically copy your Mac's enquiries, photos, owners or booking history. To keep them, securely export and restore the local database into an empty hosted database before starting the service, using PostgreSQL's pg_dump/pg_restore with compatible versions. Treat the dump as sensitive and keep it out of Git. Take a backup before restoring.

Choose a hosting plan and backup policy appropriate for real customer data. WhatsApp notifications are not configured.
