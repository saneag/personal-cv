# Alexandr Garstea — portfolio

Next.js 16, React, TypeScript, Tailwind CSS, shadcn/ui, MongoDB Atlas, NextAuth (GitHub), and Cloudflare Turnstile.

## Run locally

Use Node.js 24 and pnpm 12.6.0.

```sh
pnpm install
# Create .env.local from .env.example if it does not exist.
pnpm seed
pnpm dev
```

Open http://localhost:3000/en. Romanian and Russian are available at /ro and /ru. The private editor is /admin; it is deliberately absent from public navigation.

The current machine already has a private .env.local. Never commit it or paste its contents into logs. Without MONGODB_URI, the public pages use src/content/portfolio.json as a read-only preview. Editing requires MongoDB and configured owner authentication.

## Content and publishing

- src/content/portfolio.json is the structured starter content. The seed command initializes MongoDB once and preserves existing edits on subsequent runs.
- MongoDB content collection stores draft and published snapshots in one document. The editor saves drafts separately; publishing validates all translations and atomically replaces the published snapshot.
- Content updates invalidate the shared Next.js data cache without redeployment. Public HTML is rendered on the server with the selected language and cached content.
- Existing cached content survives background database read failures; an uncached failure shows an unavailable page. Cache expiration immediately after publishing intentionally requires a fresh database read.
- Projects can be reordered, featured, hidden, added, or removed. Keep published slugs stable to preserve existing search URLs.
- The initial previews are explicitly labelled interface illustrations, not screenshots. Upload real screenshots from the editor to replace them. Intercon's current demo has failing backend requests; FrienDo opens at login. Improving those applications is separate work.
- Images and CVs are stored in GridFS. Only screenshots attached to visible, published projects can be served anonymously. Draft screenshots require owner authentication. SVG/HTML uploads are rejected.
- Uploads use 512 KB chunks to stay below serverless request-size limits. Image limit: 2 MB (JPEG/PNG/WebP). CV limit: 5 MB (PDF). Abandoned upload chunks expire after 15 minutes. Unreferenced finished uploads are retained; monitor Atlas storage and remove obsolete assets manually when needed.
- Private phone/CV changes apply immediately; they are separate from the public draft workflow.

Admin editing is in English; content fields have EN/RO/RU tabs. All required translations must be present to publish. Draft preview requires authentication and is never cached publicly. A revision check prevents one editor session silently overwriting another.

## Environment

See .env.example for variable names. Set actual values through .env.local locally and through your hosting provider's encrypted environment settings in production.

| Variable                                | Purpose                                                                             |
| --------------------------------------- | ----------------------------------------------------------------------------------- |
| NEXT_PUBLIC_SITE_URL                    | Public origin with no trailing slash; used by canonical URLs and sitemap            |
| MONGODB_URI                             | Private Atlas connection string                                                     |
| MONGODB_DB                              | Database name, default portfolio                                                    |
| NEXTAUTH_URL                            | Same public origin; used for OAuth and origin validation                            |
| NEXTAUTH_SECRET                         | Strong random session-signing secret, unique per environment                        |
| GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET | GitHub OAuth application credentials                                                |
| ADMIN_GITHUB_ID                         | Immutable numeric GitHub ID allowed to administer the site                          |
| NEXT_PUBLIC_TURNSTILE_SITE_KEY          | Public Turnstile widget key                                                         |
| TURNSTILE_SECRET_KEY                    | Private Turnstile verification secret                                               |
| TURNSTILE_HOSTNAMES                     | Comma-separated exact allowed hostnames, without scheme or port                     |
| PRIVATE_PHONE                           | Optional private phone used by the explicit seed command                            |
| PRIVATE_CV_PATH                         | Optional local PDF path used by the explicit seed command; not needed in production |

For this owner, ADMIN_GITHUB_ID is 69859268. Access checks use the numeric provider account ID, not a mutable username or email. Sessions expire after eight hours. Only GitHub is enabled, with no public registration. OAuth consent itself must be checked with the owner account after the provider URLs are configured.

## Deploy on Vercel

1. Import this Git repository into Vercel as a Next.js application with the repository root as the root directory. Build command: pnpm build. Use the default Next.js output.
2. Add MONGODB_URI, MONGODB_DB, NEXTAUTH_SECRET, and ADMIN_GITHUB_ID as production environment variables. Configure Atlas network access for the deployment runtime; use a database-scoped user. Do not put database credentials in NEXT_PUBLIC variables.
3. For the first deployment, use the assigned Vercel URL. Set NEXT_PUBLIC_SITE_URL and NEXTAUTH_URL to that origin, then redeploy so public environment values and metadata use the correct domain.
4. In GitHub's OAuth app, set Homepage URL to https://YOUR-DOMAIN and Authorization callback URL to https://YOUR-DOMAIN/api/auth/callback/github. Add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET to Vercel, then redeploy.
5. In Cloudflare Turnstile, allow YOUR-DOMAIN. Set the public site key, private secret, and TURNSTILE_HOSTNAMES=YOUR-DOMAIN in Vercel, then redeploy. For local testing allow localhost in the widget and use TURNSTILE_HOSTNAMES=localhost locally.
6. Check /admin with your GitHub account; check phone reveal and private CV download. Rejected verification never exposes contact data. Missing provider credentials leave those features disabled.
7. Check the EN/RO/RU pages, project URLs, /sitemap.xml, /robots.txt, and social image. Submit the production sitemap through Google Search Console.

No application code change is required when adding provider credentials. Changing build-time NEXT_PUBLIC values requires redeployment. Ordinary content publishing does not.

Use separate GitHub OAuth apps for localhost and production if you want both environments usable at once. GitHub OAuth apps have one callback URL. Local homepage: http://localhost:3000; local callback: http://localhost:3000/api/auth/callback/github.

The portfolio is designed for personal use on Vercel Hobby and MongoDB Atlas Free; observe current service quotas and eligibility. Original project hosting is unchanged. A custom domain is optional; update the origin settings and provider allowlists when adding one.

## Privacy and verification

The login page has no public links and is marked noindex, but its URL can be discovered. Authentication protects data and mutations. Admin reads, draft previews, private media, and all writes enforce owner access. Mutations require an exact trusted Origin.

Turnstile tokens are checked server-side for success, hostname, and action, then recorded as consumed. Phone data is returned only after verification. CV downloads require a random, hashed, single-use grant valid for 60 seconds; expiration is checked even before MongoDB's TTL cleanup runs. These responses use no-store. Verification attempts are rate limited in MongoDB. CAPTCHA reduces automated scraping; it does not guarantee prevention.

The supplied root PDF is source material, never placed in public/. Its private download copy includes embedded PDF data. If the original PDF has already been shared publicly or committed to public Git history, the website CAPTCHA cannot protect those external copies. Keep secrets out of Git, and rotate any credentials previously shared in chat before public launch.

## Validation

```sh
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

To use installed Chrome instead of downloading Chromium, set PLAYWRIGHT_CHANNEL=chrome when running browser tests (PowerShell: $env:PLAYWRIGHT_CHANNEL='chrome').

Browser checks cover desktop/mobile layouts, localized navigation and HTML, private-data absence, anonymous access rejection, draft isolation, translation validation, and publishing. The owner workflow test signs a short-lived local test session using the configured session secret; it does not automate GitHub consent. It temporarily changes the draft, restores it in finally, and republishes the restored original content. Do not run this test against a database where another person is actively editing. CAPTCHA unit tests cover invalid tokens, wrong hostname/action, provider failure, replay rejection, and single-use grants. Live provider verification must also be checked after configuring domain allowlists.

Do not commit .env.local, .private/, test artifacts, or connection strings. The original CV and previous client/ deletions predate this implementation and are left intact.
