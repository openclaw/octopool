<div align="center">

<img src="docs/assets/octopool-github-app-512.png" alt="octopool" width="128" height="128">

# octopool

**Pool your org's GitHub identities behind a shared Cloudflare cache.**

A self-hosted GitHub read relay. One Cloudflare Worker serves shared cache hits, uses token-free GitHub transports where possible, and routes the remaining reads through the healthiest pooled PAT or GitHub App installation.

[App](https://octopool.openclaw.ai) · [Docs](https://docs.octopool.dev) · [Relay API](https://docs.octopool.dev/relay.html) · [CLI](https://docs.octopool.dev/cli.html) · [Spec](https://docs.octopool.dev/spec.html)

</div>

![Octopool banner](docs/assets/readme-banner.jpg)

---

## Why octopool

A maintainer team plus a few bots can chew through GitHub's primary rate limit fast. Every developer carries their own PAT, every GitHub App installation has its own budget, and they all run the same handful of read shapes (`gh pr view`, `gh pr checks`, `gh run list`, `gh issue list`, `gh api repos/.../pulls/N`) against the same repos, over and over.

Octopool moves that traffic off individual machines and onto Cloudflare:

- **One pool, one cache.** PATs and GitHub App private keys live as Cloudflare Worker secrets, not on laptops or in CI logs. A cache miss first tries an equivalent token-free GitHub transport, then a healthy pooled identity; eligible results populate the shared D1 cache.
- **Rate budgets add up.** Each identity keeps its own GitHub rate-limit bucket. Five PATs + one GitHub App ≈ five-plus-one combined headroom. A per-pool Durable Object picks the identity with the most remaining budget for the target resource and holds a short sticky lease so concurrent callers don't stampede the same one.
- **Cached bodies reduce repeated downloads.** Fresh edge or D1 hits reuse stored content; visibility, membership, and revalidation checks can still contact GitHub. When upstream token-free and pooled backends are unavailable or rate-limited, Octopool can also serve a bounded stale public cache entry instead of forcing the caller back to GitHub.
- **Public-page transports preserve token quota.** Public PR diffs, commit/compare diff and patch media, explicit-ref content files, human workflow-run summaries, and watch job/step metadata use [token-free GitHub endpoints](https://docs.octopool.dev/token-free.html). Machine `gh run list/view --json` exports instead use shared exact REST reads for native field semantics, with lazy workflow-name metadata. Release views requesting only tag, URL, publication time, and draft/prerelease flags can use public pages; names, raw Markdown, creation times, and release lists retain the exact anonymous API. Releases never use pooled credentials.
- **Tokens stay server-side.** Each named client authenticates to octopool with its own short caller token (issued in exchange for `gh auth token`), so one user's Macs remain independently active and measurable. Each caller retains at most 16 active client sessions, retiring the least recently updated stale session as new names appear. The underlying PATs and App private keys never leave the Worker — not into responses, not into audit rows, not into the cache.
- **Org-gated, public-repo only.** Only verified members of one GitHub org can mint a caller token, and every repo route is checked against GitHub's public-visibility endpoint before a pooled identity or cache entry is used. Private-repo callers fall back to their own `gh`.
- **Local writes, controlled fallback.** The CLI is a drop-in `gh` shim. Safe read-shaped calls try Octopool first, so the server owns cache, app/PAT routing, and pool policy. Guarded native fallback pins and checks supported maintainer reads and PR lifecycle actions; writes retain your local GitHub identity without disabling outbound protection.
- **Server and local regex protection.** Import a JSON rules file to replace private terms with approved text or purge matches before submissions. Modeled content and lifecycle commands retain strict structural snapshots; evolving native `gh` commands receive best-effort filtering across visible arguments, declared piped JSON/text, and `--input` snapshots instead of failing merely because Octopool does not know the command shape yet. Policy failures still block, and the Worker checks read inputs plus canonical outbound requests. Interactive/deferred content, arbitrary obfuscation, and other network clients remain outside the guarantee. See [CLI protection](docs/cli.md) and [administration](docs/admin.md) for precise limits and trust boundaries.

If you're not running a maintainer team and you don't care about GitHub rate limits, you don't need this.

## Architecture

```text
   developers / bots                Cloudflare                          GitHub
   ─────────────────                ──────────                          ──────
   octopool gh ...   ── caller ──▶  Worker (octopool)
                       token        ├── auth + org-membership check
                                    ├── route classify + per-pool policy
                                    ├── edge + D1 cache ─── hit ───────▶ return cached
                                    │                       miss
                                    ├── anonymous API / web / raw / Git ▶ public GitHub endpoints
                                    ├── public-repo guard ─────────────▶ GET /repos/:o/:r
                                    ├── PoolCoordinator (Durable Object)
                                    │     coalesces identical misses
                                    │     picks one identity ──────────▶ GET /repos/.../pulls/N
                                    │     records rate + cooldowns       with pooled PAT/App token
                                    ├── write D1 cache (public 200s)
                                    └── audit row (no secrets)
```

- **Worker** (`src/index.ts`, `src/router.ts`, `src/relay.ts`) — HTTP routing, auth, policy, cache orchestration, and response shaping.
- **PoolCoordinator** Durable Object (one per pool) — per-identity rate snapshots, sticky route leases, cooldowns, and cache-fill leases.
- **D1 + Cache API** — pools, callers, identities, audit events, public-repo/state proofs, and shared/edge read-through caches.
- **Cloudflare Worker secrets** — pooled PATs and GitHub App PKCS#8 private keys. Never in D1, never in logs.

## Use it (CLI)

If your org already runs octopool, install the CLI and log in:

```sh
brew install openclaw/tap/octopool
# or: go install github.com/openclaw/octopool/cmd/octopool@latest

octopool login                                  # default endpoint: https://octopool.dev
octopool login https://octopool.your-org.dev    # self-hosted endpoint
octopool install-shim                           # make gh use Octopool in every zsh
octopool whoami
```

Verified members of the deployment's `ALLOWED_GITHUB_ORG` self-enroll into its default
login pool. Admin provisioning remains available for non-default pools and manual token
issuance.

Use it like `gh` for common read shapes:

```sh
octopool gh pr view 85341 -R openclaw/openclaw --json number,title,url
octopool gh pr list -R openclaw/openclaw --search 'updated:>=2026-10-01 gateway' --json number,title,updatedAt,author
octopool gh search issues cache regression -R openclaw/openclaw --state open --json number,title,url
octopool gh pr checks 85341 -R openclaw/openclaw --json name,state,bucket
octopool gh issue list -R openclaw/openclaw --state open --json number,title,url
octopool gh run list -R openclaw/openclaw --branch main --limit 10 --json databaseId,status
octopool gh release view v0.3.0 -R openclaw/octopool --json tagName,name,url
octopool gh api repos/openclaw/openclaw/pulls/85341 --jq .number
octopool stats
octopool native-delegations --since 24h
```

Native `gh` delegations are recorded in a bounded, local-only journal with redacted
command shapes and parent-process attribution, including when a desktop app discards
stderr. `octopool native-delegations` shows the busiest groups; add `--json` for scripts.
Records are never uploaded. Set `OCTOPOOL_NATIVE_JOURNAL=0` to opt out.

Install it as a `gh` shim — safe reads try Octopool first, while supported writes and explicit server fallback signals use your local `gh` after outbound-policy checks. Active rewrite rules strictly snapshot modeled publication bodies and media attachments; evolving native command shapes receive bounded best-effort filtering:

```sh
octopool install-shim
```

The installer pins the real GitHub CLI path, creates an isolated shim symlink, updates a managed block in `.zshenv`, and verifies that non-interactive `zsh -c` commands cannot bypass Octopool. Re-running it is safe; use `--dry-run` to preview changes.

Full command surface, fallback rules, and discovery details: [docs.octopool.dev/cli](https://docs.octopool.dev/cli.html).

JSON PR/issue lists with `--search` and top-level issue/PR searches route supported
single-repository queries through REST search. Rich qualifiers require enabled pooled
search; unsupported syntax, fields, and human list-search output stay with native `gh`.

Exact repository branch-protection, ruleset list/detail, and applicable branch-rules GETs
are supported through guarded native-`gh` fallback. They retain the user's GitHub permissions
and response fields, never pooled credentials or shared cache. See the
[protection-read routes](docs/relay.md#native-protection-reads).

## Deploy it (Cloudflare)

Octopool is built to be self-deployed per org. You'll need:

- a Cloudflare account on the Workers Paid plan (Durable Objects + D1),
- a domain you can route at a Worker (Cloudflare-managed, or with a CNAME you control),
- a GitHub org you can verify membership against, and
- at least one GitHub identity to pool — a PAT or a GitHub App installation.

### 1. Clone and configure

```sh
git clone https://github.com/openclaw/octopool.git
cd octopool
pnpm install
```

Edit `wrangler.jsonc` for your account:

- `account_id` — your Cloudflare account id.
- `vars.ALLOWED_GITHUB_ORG` — the GitHub org whose members may mint caller tokens.
- `vars.DEFAULT_ALLOWED_OWNERS` — comma-separated GitHub owners (orgs/users) with scoped identity routing. Other public repositories are allowed by the public-repo guard.
- `vars.GITHUB_OAUTH_CLIENT_ID` — the OAuth client id of your GitHub App (for browser sign-in).
- `vars.GITHUB_OAUTH_CALLBACK_ORIGIN` — optional HTTPS origin registered as the GitHub OAuth callback when browser sign-in starts on a different host.
- `routes[]` — the custom domain you want octopool served on.

If you don't need OpenClaw's second-host proxy, ignore `wrangler.public-proxy.jsonc` and deploy only the main Worker.

### 2. Create the data plane

```sh
wrangler d1 create octopool
# copy the printed database_id into wrangler.jsonc d1_databases[].database_id

wrangler d1 migrations apply DB --remote
```

The `PoolCoordinator` Durable Object class is created by the migration tag in `wrangler.jsonc` on first deploy — no separate step.

### 3. Put secrets in Cloudflare

Never in `wrangler.jsonc`, never in D1, never in logs:

```sh
wrangler secret put OCTOPOOL_ADMIN_TOKEN              # used to provision callers/identities
wrangler secret put GITHUB_OAUTH_CLIENT_SECRET        # browser GitHub login (companion to GITHUB_OAUTH_CLIENT_ID)
wrangler secret put OCTOPOOL_GITHUB_ORG_TOKEN         # background org-membership + public-repo proofs
wrangler secret put OCTOPOOL_GITHUB_APP_ID            # only if you use GitHub App identities
# one secret per pooled identity, referenced by name from D1:
wrangler secret put OCTOPOOL_PAT_ALICE                # raw PAT value
wrangler secret put OCTOPOOL_GITHUB_APP_PRIVATE_KEY   # PKCS#8 (BEGIN PRIVATE KEY) PEM
```

Full secret list and rotation notes: [docs.octopool.dev/operations](https://docs.octopool.dev/operations.html).

### 4. Deploy the Worker

```sh
wrangler deploy
```

DNS-managed-by-Cloudflare domains register the custom domain in `routes[]` automatically; otherwise CNAME your domain at the Worker once.

### 5. Register at least one identity

```sh
export OCTOPOOL_ADMIN_TOKEN=...                              # the value you put above
export OCTOPOOL_URL=https://octopool.your-org.dev

# Pooled PAT identity:
octopool admin identity \
  --pool maintainers \
  --id pat_alice --login alice \
  --secret-ref OCTOPOOL_PAT_ALICE \
  --scope your-org

# Optional: let one PAT serve cache misses for any public repo after public proof:
octopool admin identity \
  --pool maintainers \
  --id pat_public --login alice \
  --secret-ref OCTOPOOL_PAT_ALICE \
  --scope '*'

# Or a GitHub App identity (PKCS#8 private key under secret-ref):
octopool admin identity \
  --pool maintainers \
  --kind github_app --installation-id 135990630 \
  --id ghapp_your-org_core --login your-cache-app \
  --secret-ref OCTOPOOL_GITHUB_APP_PRIVATE_KEY \
  --scope your-org/core
```

The first reference to a pool by name (here, `maintainers`) creates it with the default policy (owners = `DEFAULT_ALLOWED_OWNERS`, `allow_public_repos: true`, `allow_search: false`, `allow_logs: true`). Verified org members can now `octopool login https://octopool.your-org.dev` and start using the relay; the identities you registered take turns serving cache misses.

### 6. Verify

```sh
curl https://octopool.your-org.dev/.well-known/octopool
# {"service":"octopool","version":1,"api_base":"...","default_pool":"maintainers", ...}

octopool stats     # cached-body reuse, top routes, per-caller usage
pnpm e2e           # smoke-test the live deployment
```

A browser-side operator dashboard lives at `/dashboard` — GitHub-OAuth gated, requires `dashboard_role = 'admin'` on the caller row. See [docs.octopool.dev/dashboard](https://docs.octopool.dev/dashboard.html).

## What's in the box

All docs are on [docs.octopool.dev](https://docs.octopool.dev):

- [GitHub read relay](https://docs.octopool.dev/relay.html) — `POST /v1/github/request`, the supported route allowlist, response envelope, and safety caps.
- [Octopool CLI](https://docs.octopool.dev/cli.html) — `octopool login`, the `gh` shim, cache stats, and real-`gh` fallback.
- [Pooled identities & routing](https://docs.octopool.dev/identities.html) — PAT and GitHub App identities, scopes, and the coordinator's selection, leases, and cooldowns.
- [Cache & public-repo guard](https://docs.octopool.dev/cache.html) — the D1 read-through cache and public-only visibility enforcement.
- [Auth & org membership](https://docs.octopool.dev/auth.html) — caller auth, admin auth, website sessions, and the GitHub-CLI login exchange.
- [Admin & provisioning](https://docs.octopool.dev/admin.html) — registering callers and identities.
- [Dashboard](https://docs.octopool.dev/dashboard.html) — browser view for limits, cache, identity, and caller usage stats.
- [Deployment & operations](https://docs.octopool.dev/operations.html) — Cloudflare resources, config, migrations, observability, and the deploy flow.

## Development

**MUST:** Keep **Allow edits from maintainers** enabled for pull requests so
maintainers can help update the branch when needed.

The Worker is TypeScript on Cloudflare Workers; the CLI is Go.

```sh
pnpm install
pnpm check        # format + lint + vitest + types + go test + go vet
pnpm test         # vitest only
pnpm test:e2e:cli-worker # compiled CLI → local Workerd/D1/DO → public GitHub (Python 3 required)
pnpm run deploy                 # both OpenClaw Services-account Workers
pnpm run deploy:public-proxy    # octopool.dev proxy Worker only
pnpm e2e                        # smoke-test the live deployment
pnpm docs:site    # build the docs site into dist/docs-site
pnpm sql:generate # regenerate Worker query constants
pnpm sql:compile  # validate migrations and query types with sqlc
go build ./cmd/octopool
```

The CLI-to-Worker smoke uses a temporary database and an available local port,
and removes its state and Worker descendants on exit. Set
`OCTOPOOL_CLI_WORKER_E2E_PORT` to select a specific port. It reaches public GitHub,
so it remains an explicit live smoke check.

To verify native GitHub CLI merge-header behavior against local HTTP fixtures,
select an installed native binary explicitly (no GitHub credentials are needed):

```sh
OCTOPOOL_TEST_NATIVE_GH=/absolute/path/to/native/gh \
  go test ./cmd/octopool -run '^TestNativeGHMergeHeaderProtocol$' -count=1
```

The docs site is a dependency-free static generator (`scripts/build-docs-site.mjs`) that renders `docs/*.md` into an octopus-themed site, deployed to [docs.octopool.dev](https://docs.octopool.dev) via GitHub Actions on every push to `docs/`.

## License

[MIT](LICENSE) © openclaw
