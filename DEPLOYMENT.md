# Home server deployment

Run `~/bin/start-personal-cv` on Ubuntu to pull the current branch, build and test the image, initialize the schema/content without overwriting edits, start the app, check its page and print its public URL. Run the same command after pushing changes. `status`, `logs`, `restart`, and `stop` are also supported.

The wrapper calls `scripts/start-personal-cv.py` in the checkout. Tracked local changes and failed pulls/builds stop deployment. A lock prevents concurrent launches. Only this application's container and tunnel are managed.

## Configuration

The checkout is `/home/alex/personal-cv`. Keep `.env.production` private (mode 600). Compose loads it explicitly. It needs `DATABASE_URL`, a random `NEXTAUTH_SECRET`, and `ADMIN_GITHUB_ID=69859268`. The launcher sets `WEB_PORT`, `NEXT_PUBLIC_SITE_URL`, and `NEXTAUTH_URL`. Add the existing GitHub and Turnstile variables from `.env.example` to enable those integrations. No MongoDB service or credentials are used.

The app uses host PostgreSQL with dedicated `personal-cv-prod` / `personal_cv_prod` and `personal-cv-dev` / `personal_cv_dev` databases/roles. Production access is limited to the `home-apps` Docker network; development access is limited to LAN/localhost. Generated URLs are private server files under `~/.config/home-apps/personal-cv/`. They must never be committed or printed.

Uploaded image/PDF bytes live at `/srv/hdd/project-images/personal-cv`, mounted at `/app/uploads`; PostgreSQL stores metadata, content, contact details, temporary upload chunks, and expiring verification records. `pnpm seed` creates tables and inserts starter content only when missing. It preserves later edits. `PRIVATE_PHONE` and `PRIVATE_CV_PATH` remain explicit optional seed inputs. Run migrations before new runtime code when adding schema changes.

Docker binds only to loopback, on fixed port 5009 (never searched; startup fails if it is busy), and restarts the app after reboot. The container runs with a read-only filesystem, no Linux capabilities, and a 256-process limit on the external `personal-cv-private` network, with writable tmpfs mounts for `/tmp` and the Next.js cache. For a new deployment the launcher checks socket listeners and Docker reservations for that port and fails if it is taken. The separate transient `personal-cv-tunnel.service` survives logout. After reboot run the launcher to restore the public tunnel. Existing live tunnel URLs are reused across deployments; after a tunnel restart the temporary hostname changes. Update the GitHub OAuth callback and Turnstile allowed hostname when that happens, then rerun the launcher. A stable domain requires a separately configured named tunnel.

GitHub OAuth Homepage is the printed HTTPS origin; callback is `/api/auth/callback/github`. Turnstile must allow that exact hostname and `TURNSTILE_HOSTNAMES` must contain it. Missing provider keys leave the corresponding features unavailable. Changing public environment values requires a rebuild. Never use Cloudflare test keys for production verification.

## Verification and backups

The image build runs TypeScript, unit tests and the Next.js production build. Check all three languages, project pages, sitemap, robots, social image, unauthorized admin requests and provider configuration after launch. Actual OAuth consent and live CAPTCHA require the configured owner/provider accounts.

`pnpm exec tsx tests/postgres.integration.ts` runs against a development `DATABASE_URL`, uses a temporary schema and temporary uploads, and cleans both in `finally`. It checks optimistic revisions, publishing, SQL input, private asset types, multipart bytes and concurrent one-use grants. Never run it with the production role.

Back up the PostgreSQL database and HDD uploads together. Do not delete upload files just because they are not currently referenced: drafts/private CVs may still need them. Existing MongoDB content, if any, is not imported automatically; this deployment initializes the committed starter content.
