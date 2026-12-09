# GitHub Actions deployment to Lightsail

The workflow follows `splitease-backend`: test in GitHub Actions, deploy over SSH,
and manage the API with PM2. Laidoff runs JavaScript directly and has no build step.

Pushes and pull requests to `main` run syntax checks, unit/HTTP tests, migrations,
and integration tests against a disposable PostgreSQL 16 database. A successful
push to `main` then deploys. **Run workflow** also supports deployment from `main`.
Pull requests never access deployment secrets or deploy.

Integration files run sequentially with database logging enabled because the
logging tests temporarily rename a log table to simulate a database outage.

## Shared server layout

| Setting | Laidoff | Existing Splitease |
| --- | --- | --- |
| Application directory | `~/laidoff-backend` | `~/splitease-backend` |
| PM2 process | `laidoff-backend` | `splitease-backend` |
| Local API port | `9090` | `9890` |
| Database | `laidoffcircle` | Existing Splitease database |

Deployment commands target only Laidoff. They do not change Nginx, firewall rules,
PostgreSQL server configuration, or the Splitease process. Dependency installation
still shares the instance's CPU, memory and disk, so keep swap and free space
available. The script caps npm's JavaScript heap at 384 MB; native installs can
use additional memory.

## GitHub secrets

Create the `production` environment in the **laidoff-backend** GitHub repository.
Add these secrets at repository level or inside that environment:

| Secret | Value |
| --- | --- |
| `LIGHTSAIL_HOST` | The same Lightsail hostname or IP used for Splitease |
| `LIGHTSAIL_USER` | The same deployment user, usually `ubuntu` |
| `LIGHTSAIL_SSH_KEY` | The complete private key, including BEGIN/END lines |
| `LIGHTSAIL_KNOWN_HOSTS` | Optional override for the pinned public host key in `deploy/ssh_known_hosts` |

Secrets from the Splitease repository are not automatically available here. Copy
the first three values to this repository. The workflow falls back to the public
Ed25519 host key supplied for `65.2.206.215` in `deploy/ssh_known_hosts` when
`LIGHTSAIL_KNOWN_HOSTS` is unavailable. For another host or a host-key rotation,
update that file or set the override. Obtain the
host-key entry from a trusted existing SSH configuration, or collect it with
`ssh-keyscan -H YOUR_LIGHTSAIL_HOST` and verify its fingerprint using the Lightsail
console before saving it. Deployment uses strict host-key checking.

## One-time server setup

Use the same Unix user and PM2 daemon as Splitease. The server needs Node.js 22,
npm, PM2, Bash, curl, tar and `flock` (Ubuntu's `util-linux` package). If Node is
installed through nvm, the script loads `~/.nvm/nvm.sh` and selects Node 22.
Reuse the existing PM2 startup service and swap configuration; do not recreate
them for this app.

1. Create `~/laidoff-backend` if it does not already exist. An existing checkout
   can stay there: deployments use its `releases/` subdirectory and do not reset
   its Git files.
2. Create `~/laidoff-backend/.env` using `.env.production.example`. Set
   `NODE_ENV=production`, `HOST=127.0.0.1`, `PORT=9090`, `TRUST_PROXY=true`,
   Laidoff's own database credentials, CORS origins and email settings. Use
   `chmod 600 ~/laidoff-backend/.env`.
3. Create the `laidoffcircle` PostgreSQL database and its application user if
   needed, following the main README. The database must support `pg_trgm` and
   `citext`. Back up an existing production database before the first deployment.
   The workflow applies migrations; it does not create the database or user.
4. Keep uploaded files in `~/laidoff-backend/uploads` and
   `~/laidoff-backend/private-uploads`, and the log outbox in
   `~/laidoff-backend/.log-outbox`. Each release links to those directories.
   Absolute paths already configured in `.env` also work: keep those directories
   writable by the deployment user. Other relative storage paths are not linked;
   convert custom paths to absolute paths before deploying.
5. Keep Firebase credentials outside releases. An existing
   `~/laidoff-backend/serviceAccountKey.json` is linked into each release for
   compatibility. Prefer an absolute `GOOGLE_APPLICATION_CREDENTIALS` path and
   restrict the file to the application user. Credentials are never uploaded
   from GitHub Actions.
6. Keep Laidoff's existing Nginx virtual host pointing to `127.0.0.1:9090`.
   If this is a new service, create a separate virtual host for its API domain,
   with HTTPS and WebSocket proxy support. Do not replace Splitease's site.
   Keep the application ports private behind the reverse proxy.
7. If Laidoff already runs under the older `pm2 start npm` setup, the process is
   kept. The script updates the code in the folder it runs from, restarts it, and
   moves the replaced files to `~/laidoff-backend/releases/backup-<release>`.
   `.env` and uploads are not touched. A failed start restores the old code.
   In this mode `current` is not used, so the Operations commands below that use
   it do not apply; work from the process's own folder.

Push this configuration to `main`, or select **Actions > CI/CD > Run workflow**
on `main` after it has been pushed. Initial deployment starts the new process;
later deployments restart that process after installation and migrations succeed.

## Release and rollback behavior

The workflow packages the tested commit's production source and lockfile. It
uploads no `.env`, private keys, service accounts or local uploads. The server:

1. Acquires a Laidoff deployment lock and extracts a unique release under
   `~/laidoff-backend/releases/<commit>-<run>-<attempt>`.
2. Links persistent files and installs only production dependencies with `npm ci`.
3. Applies pending migrations before switching the running application.
4. Atomically switches `~/laidoff-backend/current`, restarts the Laidoff PM2
   process, and polls `http://127.0.0.1:9090/ready` with bounded requests.
5. Saves the PM2 process list after readiness succeeds. If activation/readiness
   fails, it switches back to the previous managed release and checks it again.

Failed installs or migrations leave the previous process running. Already applied
migrations are **not** reversed, including successful migrations preceding a later
failed migration. Use additive migrations compatible with both application
versions. The first deployment has no previous managed release: a failed start
stops the new process and requires a corrected deployment.

The PM2 config uses the stable `current` path so restarts and reboots follow the
active release. It runs a single instance, matching process-local rate limiting,
and disables startup auto-migration because deployment has already migrated.
Restarts cause a brief interruption; this is not a zero-downtime setup.

Old releases and failed uploads are retained for inspection. Check disk space and
remove old inactive release directories and archives periodically. Keep the
active release and at least the previous healthy release. Never remove `.env`,
runtime directories or the targets of `current` while cleaning up.

## Operations

```bash
pm2 status
pm2 logs laidoff-backend --err --lines 100 --nostream
curl --fail http://127.0.0.1:9090/health
curl --fail http://127.0.0.1:9090/ready
readlink -f ~/laidoff-backend/current
```

Run administrative commands from `~/laidoff-backend/current`, for example
`cd ~/laidoff-backend/current` followed by `npm run admin:make -- you@example.com`.
After editing `.env`, use the active ecosystem config to restart the app:

```bash
pm2 startOrRestart ~/laidoff-backend/current/deploy/ecosystem.config.js --only laidoff-backend --update-env
pm2 save
```

For a failed deployment, inspect the GitHub Actions logs and Laidoff's PM2 logs.
An SSH failure usually means missing repository secrets, an incorrect host key,
or a key not authorized for the selected user. An install killed with exit 137
usually means the shared instance needs more available memory or swap.
