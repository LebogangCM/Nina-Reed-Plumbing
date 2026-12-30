# GitHub + Render Free setup

> **Free-plan storage warning:** this application currently stores enquiries, product changes and uploaded images in `data/store.json` and `data/uploads/`. Render Free has an ephemeral filesystem. Those changes can be lost after restarts, redeploys or spin-down. Use this setup for a preview/demo, not for real production enquiries without a managed database or persistent storage. See [Render Free limitations](https://render.com/docs/free).

## 1. Prepare the GitHub repository

1. Extract the ZIP on your computer.
2. Create a new repository on GitHub. A private repository is recommended because this project contains administrator and enquiry functionality.
3. From the extracted project folder, run:

```bash
git init
git branch -M main
git add .
git commit -m "Initial Nina Reed website"
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

Replace the repository URL with your own. Do not create or upload a `.env` file. The supplied `.gitignore` excludes `.env`, `data/store.json`, uploaded files, dependencies and build output.

## 2. Generate secrets

Run these commands locally, not in the repository. Replace the password placeholder with a strong unique password.

```bash
# Produces ADMIN_PASSWORD_HASH in the form salt:hash
node --input-type=module -e "import crypto from 'node:crypto'; const password='REPLACE_WITH_A_STRONG_PASSWORD'; const salt=crypto.randomBytes(16).toString('hex'); console.log(salt+':'+crypto.scryptSync(password,salt,64).toString('hex'));"

# Produces SESSION_SECRET
node --input-type=module -e "import crypto from 'node:crypto'; console.log(crypto.randomBytes(32).toString('hex'));"
```

Keep the generated values private. They are administrator credentials, not business contact details.

## 3. Deploy through Render Free

### Blueprint method — recommended for this package

1. Open [Render Dashboard](https://dashboard.render.com/) and select **New → Blueprint**.
2. Connect your GitHub repository.
3. Select the included **`render.yaml`**. It is configured with `plan: free` and no persistent disk.
4. Complete the prompted environment variables:
   - `ADMIN_PASSWORD_HASH`: the hash generated above.
   - `SESSION_SECRET`: the random secret generated above.
   - `PUBLIC_SITE_URL`: use the Render service URL when available, or update it after deployment.
5. Deploy and wait for the build to finish.

### Manual dashboard method

1. Select **New → Web Service** and connect the GitHub repository.
2. Use these settings:
   - **Runtime:** Node
   - **Plan:** Free
   - **Build Command:** `npm ci --include=dev && npm run build`
   - **Start Command:** `npm start`
3. Add these environment variables:
   - `NODE_ENV=production`
   - `ADMIN_USERNAME=admin` (or another username)
   - `ADMIN_PASSWORD_HASH=<generated hash>`
   - `SESSION_SECRET=<generated secret>`
   - `COOKIE_SECURE=true`
   - `PUBLIC_SITE_URL=https://your-service.onrender.com`
   - `DATA_FILE=data/store.json`
4. Do not attach a persistent disk when using the Free plan.
5. Deploy. Render supplies the `PORT` environment variable automatically; the server uses it.

## 4. Post-deployment checks

1. Open `https://your-service.onrender.com/api/health` and confirm it returns `{"ok":true,"environment":"production"}`.
2. Open the site and confirm Light Mode is the initial preview.
3. Sign in at `/admin` using the username and the original strong password used to generate the hash.
4. Submit a test enquiry, confirm its reference, and review it in the administrator register.
5. Set `PUBLIC_SITE_URL` to the final public URL and redeploy if it was not set during creation.
6. If using a custom domain, update DNS and then update `PUBLIC_SITE_URL` again.

## Important limitations

- **Free preview only for the current data store:** enquiries, product changes and uploaded images are not durable on Render Free. Do not rely on this setup for real customer enquiries.
- A free-production setup needs a managed database such as Render Postgres. The JSON-store migration is not included in this ZIP. Render Free Postgres databases also have their own expiry limitations; see [Render Free limitations](https://render.com/docs/free).
- Never commit `.env`, `data/store.json` or `data/uploads/*`.
- The initial catalogue entries are examples, not confirmed inventory.
- WhatsApp enablement, the exact map pin and the supplied premises image still require business-owner confirmation.
- The ZIP contains no administrator password, session secret, customer enquiries or dependency/build directories.

## Optional paid alternative

`render.paid-production.yaml` is included in the workspace as an optional paid persistent-disk configuration. It is intentionally **not** the default in the free ZIP. Render persistent disks require a paid service and disable zero-downtime deploys; see [Render persistent disks](https://render.com/docs/disks).
