# Changelog

## Unreleased

### Maintenance

- Reduce temporary memory use when combining pages from `gh api --paginate`, including `--slurp`.
- Run the required CI gate on GitHub merge queue candidates.
- Wait seven days before Dependabot proposes routine Go module and GitHub Actions updates.
- Build future CLI releases with Go 1.27.5 and run Worker CI on Node.js 24.24.0 to pick up upstream security fixes.
- Use CodeQL Action 4.39.7 for the upstream fix to token redaction in debug artifacts.

## 0.10.1 - 2026-12-04

**Highlights:** Relay single check runs and workflow-run concurrency groups through the pool instead of personal tokens, restore token-free issue, workflow, and run-list pages for GitHub's current markup, and match native gh output in more views. Release binaries now build with the patched Go 1.27.4 toolchain.

### Fixes

- Relay single check-run and workflow-run concurrency-group reads through the shared public-repository cache and identity pool instead of falling back to personal tokens.

- Preserve the null body of empty Actions job logs when serving them from cache.

- Sort labels case-insensitively in human issue and pull request views, matching native gh while preserving label order in JSON and issue lists.

- Show every step of failed jobs in human run views, including jobs that timed out or require action, matching native gh.

- Match native gh reviewer summaries in human PR views: show the latest review state, sort completed reviews before requests, and keep team and user names distinct.

- Preserve SQL literals and comments containing query annotation text when generating Worker queries.

- Restore token-free issue summaries for GitHub’s current embedded page data while preserving Markdown bodies, author identities, and complete labels.

- Restore token-free workflow lists and workflow views for GitHub’s current embedded JSON catalogues, falling back when the catalogue is incomplete.

- Restore token-free Actions run lists for GitHub’s current embedded JSON pages, retaining bounded metadata enrichment and conservative API fallback.

- Return an empty string for repositories without a description in `repo view --json` and `search repos --json`, matching native gh and preserving jq string operations.

- Return empty strings for unnamed releases and missing release notes in release JSON output, preserving native gh string operations.

- Return empty strings for issues and pull requests without a body in list and view JSON output, matching search exports and native gh.

- Show dashboard activity ages in the correct timezone when timestamps come from SQLite.

- Preserve large integer results from `--jq` when viewing issues and pull requests instead of rounding them through floating point.

- Preserve GitHub response formats when Accept parameters contain quoted media-type text by leaving negotiation to the API.

- Keep quoted Link metadata from changing CLI pagination, including titles containing semicolons or escaped quotes.

- Decode numeric HTML references in GitHub issue and pull-request titles using HTML character rules, including euro signs and replacement characters for invalid code points.

- Ignore duplicate Link relation parameters during CLI pagination, preserving the first relation and separate next-page links.

### Maintenance

- Refresh the development toolchain and workflow pins while retaining the existing Worker test pool; build release binaries with Go 1.27.4, which includes the November cgo/linker security fixes.

### Upgrade notes

- Run `brew upgrade octopool`; no re-login or cache purge is required. The matching Worker (single check-run and concurrency-group routes, immutable live reads, and the public-proof overlap) is already deployed.

## 0.10.0 - 2026-11-26

**Highlights:** Improve CLI response fidelity and upstream error handling, reduce redundant cache and API work, and strengthen release validation across supported platforms.

- Preserve label creation order, node IDs, and browser URLs in `gh label list` by using native gh for the command.

- Bound GitHub profile response reads during sign-in and user lookup, returning typed upstream errors for oversized or unreadable responses.

- Delegate unsupported repository-view and release-list JSON fields to native gh instead of returning fields that the native commands reject.

- Enforce the response byte cap when minting GitHub App installation tokens; cancel oversized bodies and leave them out of the token cache.

- Avoid stalling web fallbacks and redirect errors while a discarded response's stream cleanup waits for another consumer.

- Resolve repository clone URLs ending in `.git/` to the correct repository for CLI reads.

- Preserve `__proto__` GraphQL aliases when sanitizing live and cached relay responses.

- Avoid a redundant full-body copy when the CLI reads JSON relay responses.

- Keep quoted HTML attributes and comments out of extracted GitHub titles and text when they contain angle brackets.

- Return response-size errors immediately when cancelling an oversized stream waits for another consumer.

- Merge paginated CLI JSON arrays when the response Content-Type uses mixed case or whitespace.
- Fall back before printing paginated CLI responses when header-less pages change from a JSON array to an object collection.

- Resolve encoded pool names consistently in health, stats, string-rewrite policy, and admin identity routes; reject malformed path encoding.
- Update the development test runner to Vitest 4.1.12 while retaining the existing Cloudflare Worker test pool.
- Update the repository and CI package-manager pins to pnpm 11.28.12, preserving the dependency lockfile and approved build scripts.

- Send encoded CLI JSON request bodies without an extra full-body string copy, preserving redirect replay.

- Bound the fallback CLI shim-content probe to 8 KiB plus one byte instead of loading whole candidate executables.

- Batch pooled larger Actions run-list cache reads while preserving candidate order, access checks, small-page projection, and cache-miss reporting.
- Preserve null entries in pull-request list JSON output and jq expressions when projecting selected fields.

- Select requested pull-request list JSON fields before serialization, avoiding a redundant encode/decode pass while preserving output formatting.

- Batch pooled cache reads when checking whether an Actions run attempt completed, preserving candidate order, access checks, and conservative fallback TTLs.

- Skip workflow-run and catalogue reads for `gh pr checks` output with unique, slash-free check names that does not request event or workflow metadata, preserving check identity validation and native deduplication.
- Run a deterministic compiled CLI-to-Worker cache smoke test on every pull request.

- Run the Go test suite and vet on native macOS as well as Linux and Windows, covering Darwin-specific filesystem and process helpers.

- Compile each relay request's authoritative string-protection rules once and reuse the request-local snapshot for outbound checks.

- Load dashboard database panels in one read-only batch for a consistent snapshot and fewer database round trips.
- Apply the configured byte cap and request deadline while reading GitHub OAuth token responses; reject stalled or oversized bodies before profile lookup.
- Reuse the session-token hash when updating dashboard session activity after authentication.

- Batch main CodeQL analysis weekly while preserving PR and manual scans.
- Batch pooled Actions job-aggregate cache reads while preserving candidate validation, projection, and cache-miss reporting.
- Batch identity-backed workflow catalogue cache reads while preserving anonymous-first lookup and identity validation.

- Batch pooled run-proof cache reads when reusing equivalent Actions job lists, preserving candidate order and current identity checks.

- Select requested issue-list JSON fields before serialization, avoiding an extra encode/decode pass while preserving output formatting.
- Keep repository-search JSON fields distinct from repo-view fields, delegating unsupported search fields to native gh before making relay requests.

- Avoid redundant response-body copies when processing anonymous GitHub API and public web responses.
- Reuse public repository and user field filters across relay responses instead of allocating them per request.
- Read pool statistics in one D1 batch for a consistent report with fewer database round trips.

### Fixes

- Normalize login and discovery URLs with an empty query marker so the CLI requests the correct discovery and API paths.

- Escape complete pool-name path segments in CLI health, stats, and identity requests so reserved characters cannot change the URL path or query.

- Fall back to shared storage when an edge cache response envelope is malformed instead of failing requests or serving invalid body encodings.

- Refetch cached Actions logs with future creation timestamps instead of extending their freshness and retention windows.
- Recheck exact, identity-backed, and coalesced cache hits after awaited validation and fill handoffs so expired or over-age bodies are not reported as fresh.

- Fall back from public workflow HTML when workflow IDs are malformed instead of returning coerced or nonpositive IDs.

- Reject malformed GitHub App token responses and blank or expired installation tokens before use.

- Honor quoted request `max-age` values and ignore directive-like text inside quoted Cache-Control extensions.

- Reject malformed UTF-8 in anonymous API JSON and Actions job-group responses instead of returning silently altered text.

- Preserve numeric precision received by the CLI when selecting JSON fields, including workflow IDs and nested values.
- Reject mismatched or invalid run IDs in human `gh run view` before fetching jobs or printing a mixed run summary.
- Keep `gh run watch` polling when a rerun starts while jobs are loading, instead of printing the previous attempt and exiting with its result.

- Recheck GitHub organization membership when its stored verification timestamp is in the future instead of extending the authorization window.

- Preserve large integers and precise numeric values in CLI JSON responses, including `stats --json`, without accepting trailing JSON data.

- Preserve JSON response headers supplied as `Headers` or header pairs, and honor cache-control overrides regardless of header-name casing.

- Use the 24-hour default for malformed or unsafe `ORG_VERIFY_TTL_SECONDS` values instead of silently truncating or extending membership rechecks.

- Preserve literal HTML entity text in public issue and pull-request list titles and workflow metadata by decoding each reference only once.

- Fall back to exact GitHub API ref responses when a public Git advertisement contains invalid UTF-8, and retire cached ref names from the older decoder.

- Treat malformed browser session and OAuth state cookies as missing credentials instead of returning an internal server error.

- Preserve weighted `Accept` negotiation at the GitHub API instead of forcing a public diff or patch representation that the caller may have excluded.

- Use default integer limits for malformed or unsafe configuration values instead of silently truncating unit suffixes, fractions, or exponents.

- Accept case-insensitive JSON media types on login, provisioning, and relay requests while rejecting non-JSON types that merely contain `application/json`.

- Continue independent scheduled cleanup after a table fails, preserving per-table budgets and reporting failures after all tables have been attempted.

- Prune expired PR-state verification proofs during scheduled maintenance without removing fresh proofs or their cached responses, using the existing per-table cleanup budget.
- Clarify configured identity health and add `octopool health --capacity` for observed rate exhaustion, cooldowns, and leases.

- Count UTF-8 bytes in serialized cached JSON payloads for stats and the dashboard, correcting non-ASCII undercounts without changing the metric to physical database allocation.
- Prune expired dashboard sessions during scheduled maintenance in indexed batches, preserving unexpired sessions and existing per-table cleanup budgets.

- Replace out-of-range numeric HTML entities instead of aborting GitHub page text extraction.

- Decode mixed-case JSON response media types correctly while preserving non-JSON response bytes and secondary-rate-limit feedback.

- Encode binary response envelopes in bounded base64 chunks to reduce large-payload encoding overhead while preserving exact wire bytes.

- Avoid copying Git advertisement packet bytes while parsing public ref listings.

- Warn when a protected immediate PR merge targets an already-merged PR, matching native gh's successful stderr warning and skipped remote deletion without repeating the merge PUT.
- Distinguish unmodeled protected content command shapes from unsafe-input blocks with a fixed diagnostic pointing to native `ghx`, preserving policy failures and existing delegation.

### Performance

- Skip the redundant organization profile lookup when PR views already contain the head owner's type, node ID, and login, preserving user names and incomplete-identity validation.

## 0.9.10 - 2026-10-24

**Highlights:** `gh pr merge --delete-branch`/`-d` now works under string rewrite protection instead of failing with a misleading policy block, CLI binaries build with Go 1.26.10 so TLS verification rejects the compromised eMudhra keys, and `gh api --cache` reads relay through the pool while several PR-view and run exports make fewer or overlapping GitHub reads.

### Performance

- Skip the unused basic PR read for `gh pr view --json comments`, retaining live comment pagination and both local viewer checks.
- Stop fetching workflow catalogue pages once `gh run list --json workflowName` has resolved every requested workflow ID, preserving page validation and missing-workflow lookups.
- Fetch PR files and status-check rollups concurrently when both are selected in `gh pr view --json`, preserving pagination, cancellation, and final head verification.
- Load jobs and workflow metadata concurrently for `gh run view --json jobs,workflowName` once the owning run is verified, preserving output, job order, request limits, and freshness.
- Overlap the public-proof owner's pooled cache-miss fetch with repository verification; hold followers until proof succeeds and cancel denied work without publishing responses or retaining late ownership grants.
- Reuse cached full-SHA file contents, Git trees, and blobs for live reads while preserving visibility and freshness guards; keep Actions deletion checks and mutable commit metadata live.
- Serve later pages of large Actions run job lists from the cached complete job aggregate instead of refetching them, preserving freshness, visibility, and source-identity checks.

### Fixes

- Support `gh pr merge --delete-branch`/`-d` under string rewrite protection with guarded remote cleanup and preserved local branches; distinguish unsupported merge/ready options from policy blocks without echoing input.
- Relay `gh api` GET reads with `--cache` using the requested maximum age, preserving explicit Cache-Control headers and native fallback for invalid durations, non-GET requests, and cached rate-limit reads.
- Keep generic repository GraphQL queries selecting `mergeStateStatus` on native gh credentials, since scoped read-only App tokens can report a different merge state; preserve fixed landing and PR-view projections.
- Refresh stale workflow-run progress on the next scheduled `gh run watch` poll so cached in-progress responses cannot indefinitely delay completion detection.
- Delegate `gh issue view --json` to native gh when the number is a pull request, so it reports `MERGED` and PR fields instead of a relayed `CLOSED` issue.
- Build CLI binaries with the Go 1.26.10 toolchain so TLS verification rejects the compromised eMudhra intermediate keys.

### Upgrade notes

- Run `brew upgrade octopool` for the CLI changes, including `--delete-branch` support and the Go 1.26.10 toolchain; no re-login or cache purge is required. The Worker changes (denied pooled-read cancellation, immutable Git content reuse, cached Actions job pages, and generic GraphQL merge-state routing) need no D1 migrations and take effect when the Worker is deployed from the release commit.

## 0.9.9 - 2026-10-14

**Highlights:** `gh pr view --json mergeStateStatus` and `gh issue view --json stateReason` now relay through the pool instead of spending personal GraphQL, and correctly queued CLIs no longer get `relay_overloaded` fallbacks onto personal tokens.

### Fixes

- Relay PR `mergeStateStatus` through live pooled GraphQL and issue-view `stateReason` with native assignee exports, retain native JSON formatting and known field names in delegation journals, and keep enabled auto-merge exports on caller credentials.
- Prevent avoidable relay overloads with eight concurrent CLI reads by reserving foreground admission capacity beside background refreshes and acknowledging normal permit release before returning responses, with bounded cleanup waits.

### Maintenance

- Keep Actions run-membership lookups first to avoid pool-wide D1 cache reads.
- Parallelize Worker checks, native Go checks, and release snapshots; retain the required aggregate CI check and report per-table retention progress and exhausted batch budgets.
- Batch relay identity-cache fallbacks and validator reads, preserving candidate order, eligibility checks, and publication rereads.
- Add sampled Worker traces, outer relay `Server-Timing`, and versioned audit phase timings and operation counts.

### Upgrade notes

- Run `brew upgrade octopool` for the `mergeStateStatus`/`stateReason` relay; no re-login or cache purge is required. The Worker changes (admission headroom, batched cache reads, phase timing with D1 migration `0025_audit_timings`) are already deployed from main.

## 0.9.8 - 2026-10-11

**Highlights:** `gh pr diff --name-only` now relays through the token-free diff transport instead of spending personal GraphQL on every call, and pooled relay misses no longer queue behind unrelated cache publications in the pool coordinator.

### Fixes

- Serialize publication coordination per resource so slow D1 acquisitions no longer block unrelated cache fills, public proofs, or pool identity selection and feedback.
- Relay `gh pr diff --name-only` through the token-free diff transport with native path output, avoiding personal GraphQL reads to resolve numeric PRs.

### Maintenance

- Refresh pnpm, Wrangler, Vite, Node type definitions, and formatting/linting tooling within the existing runtime floors and 48-hour dependency cooldown.

### Upgrade notes

- Run `brew upgrade octopool` for the `--name-only` relay; no re-login or cache purge is required. The Worker coordination fix deploys from the release commit with no D1 migrations.

## 0.9.7 - 2026-10-07

**Highlights:** REST PR writes (`gh pr comment`, `gh pr close`, `gh pr edit --body-file`) follow GitHub repository-rename redirects safely instead of failing, and token-free Actions run lists no longer report an empty list for numeric workflow ids or missing workflow names.

### Fixes

- Trust a zero-run public Actions workflow page only when it links the workflow file, so numeric workflow ids and missing workflow names fall back to the API instead of reporting an empty run list. Thanks @SebTardif.
- Follow GitHub repository-rename redirects for REST PR comment, close, and edit writes by resolving the canonical owner/name and applying string-rewrite policy before replaying the write once. Thanks @SebTardif.

### Upgrade notes

- The Worker fix is already deployed from main fb72d9f; no D1 migrations. Run `brew upgrade octopool` for the CLI fix; no re-login or cache purge is required.

## 0.9.6 - 2026-10-06

### Features

- Relay public check-suite detail and check-run lists through the shared cache and pooled identities, including paginated and slurped `gh api` reads with native output and bounded, age-scaled freshness.

### Fixes

- Protect asynchronous PR merges with immutable head, method, action, and bypass fields; rewrite only commit text, pin omitted heads, and poll status with the local writer. Preserve local `--template`/`-t` formatting through modeled API snapshots alongside `--jq`; reject unsupported merge request syntax before native dispatch. Callers can require this guard with `gh api -H 'X-Octopool-Require: merge-async-v1'` as the first API option; older protected CLIs refuse it until upgraded.
- Keep new releases in draft until macOS binaries are signed and notarized and the uploaded final assets and checksums are verified, preventing unsigned downloads and changing Homebrew hashes after publication.

## 0.9.5 - 2026-10-03

**Highlights:** Move more reads off the caller's personal GitHub budget: repo-scoped searches and `pr list --search` run through pooled REST search, every CLI caller on a machine shares one relay concurrency budget, repository GraphQL reads reuse the Worker's 60-second cache, and a local journal attributes the native `gh` delegations that remain.

### Features

- Journal native `gh` delegations locally with redacted command shapes, parent-process attribution, private sandbox fallback, and `octopool native-delegations` summaries; records are never uploaded and `OCTOPOOL_NATIVE_JOURNAL=0` opts out.
- Relay JSON PR/issue lists with `--search` and richer top-level search qualifiers through cacheable REST search, preserving native exports and falling back for unsupported queries, fields, search denial, or rate limits; accept comma-separated `in:` fields.
- Relay single-repository searches with common issue/PR filters, dates, quoted phrases, and non-scope negation while preserving public-repository and pooled-identity safeguards.
- Relay live PR-view boolean `maintainerCanModify`, native `mergedBy` exports, and explicitly null `autoMergeRequest` from REST, retaining native fallback for incomplete or unsupported metadata.

### Fixes

- Share private per-user temp relay slots between sandboxed and normal CLI callers to keep one concurrency budget, resolving macOS's canonical temp directory across `TMPDIR` overrides and falling back to cache slots only when temp is unusable.
- Accept repository GraphQL cache entries up to 60 seconds old by default, matching the Worker's TTL while preserving explicit Cache-Control headers and `OCTOPOOL_FRESH` live reads.

### Upgrade notes

- The Worker search changes are already deployed from main b6e5a35, and the `maintainers` pool now has `allow_search: true`; no D1 migrations. Run `brew upgrade octopool` for the CLI changes; no re-login or cache purge is required. Upgrade every CLI copy on a machine so sandboxed and normal callers share the new temp-directory slot pool.

## 0.9.4 - 2026-10-02

**Highlights:** Keep the Codex desktop app's PR-panel GraphQL bursts on the pooled relay instead of the caller's personal token, and stop transient relay admission failures from surfacing as 500 errors.

### Fixes

- Retry transient backend-admission RPC failures once and fall back to local GitHub credentials when admission remains unavailable, preserving concurrency limits and safe background cleanup.
- Keep sandboxed read bursts on the relay with private temp-directory concurrency slots when cache locks are unavailable and bounded jittered backoff for client-admission overloads before native fallback.

### Upgrade notes

- The Worker admission fix is already deployed from main d40157d; no D1 migrations. Run `brew upgrade octopool` for the CLI fix; no re-login or cache purge is required.

## 0.9.3 - 2026-10-01

**Highlights:** Move more read traffic onto the pooled relay and its cache: Codex-app batched PR GraphQL no longer spends the caller's personal GraphQL budget, `gh run watch` finishes without redundant live reads, terminal CI data stays fresh for six hours, and PR author lookups stay cacheable under `OCTOPOOL_FRESH=1`.

### Features

- Codex-app style batched PR GraphQL reads (same-repo aliases plus `viewer { login }`) now use the pooled read relay and cache instead of the caller's personal GraphQL budget; `viewer { login }` is answered locally only when native gh's active account matches the Octopool login, and GraphQL reads without Cache-Control accept 20-second-old cached results.
- Let `gh run watch` finish without extra live GitHub reads when run completion and terminal job freshness are already proven by a live fetch or a relay `cache_created_at` at least two seconds after the watch started.
- Keep completed attempt-pinned run views, proven completed-attempt job lists, and completed single jobs fresh in the relay cache for six hours, preserving mutable CI TTLs and caller age bounds.
- Keep PR author identity lookups cache-eligible for up to one hour under `OCTOPOOL_FRESH=1`, preserving live PR reads and identity validation.

### Fixes

- Run real `gh` with a stderr notice when Octopool is not logged in, instead of failing every shimmed command with `class=setup`; local string-rewrite rules still apply, broken saved logins still fail closed, and `OCTOPOOL_NO_FALLBACK=1` keeps the old refusal.

### Upgrade notes

- The Worker changes (`cache_created_at` relay metadata, same-repository GraphQL aliases, six-hour terminal CI freshness) are already deployed from main 64f1bba; no D1 migrations. Run `brew upgrade octopool` for the CLI changes; no re-login or cache purge is required.

## 0.9.2 - 2026-09-29

**Highlights:** Raise relay cache reuse without weakening live reads: bounded stale-while-revalidate for CI status and PR reads, run views served from cached run lists, job pages shared across attempt-pinned and latest forms, age-scaled check freshness, and per-miss audit reasons to guide further tuning.

### Features

- Reuse raw latest-run and attempt-pinned job pages in both directions when fresh cached run metadata proves the latest attempt, preserving source freshness, bounded SWR, pagination, identity, and visibility checks; keep `filter=all` exact-key only.
- Serve exact run views from fresh indexed REST run-list pages when the complete run object is present, preserving list freshness, caller age bounds, visibility, identity, and representation checks.
- Extend the bounded 60-second stale-while-revalidate window to PR views/files, issue comment lists, and contents reads without an explicit maximum age; live reads remain unchanged.
- Serve CI status entries for up to 60 seconds past fresh expiry when no caller maximum age is set, with bounded, coalesced background refreshes that preserve foreground admission capacity and live-read behavior.
- Record why cache-accepting relay reads miss (`absent`, `expired`, `caller_max_age`, `unusable`, or `uncacheable`) in audit rows, including terminal job-log cache lookups, without extra D1 reads.
- Scale settled check-run, check-suite, and commit-status collection freshness with the newest item timestamp from 60 to 300 seconds, preserving 120-second ref caps and live-read bounds.

### Upgrade notes

- The Worker changes and D1 migrations `0023`/`0024` are already deployed; this release changes no CLI behavior. `brew upgrade octopool` keeps the fleet on the current version.
- Apply D1 migration `0024_run_list_items.sql` before or with the Worker deploy, before it serves traffic; run-list membership warms on publication without backfilling existing bodies. No CLI upgrade, cache purge, or re-login is required.
- Apply D1 migration `0023_audit_cache_miss_reason.sql` before or with the Worker deploy, before it serves traffic; new audit inserts require the nullable column. No CLI upgrade, cache purge, or re-login is required.

## 0.9.1 - 2026-09-28

**Highlights:** Take common PR writes and read-only repository GraphQL off the maintainer's personal GraphQL budget: comments, body edits, and closes go over REST with your own token, and eligible `gh api graphql` reads run on a repo-scoped GitHub App token through the relay.

### Features

- Send common numeric PR comments, body-only edits, and closes through GitHub REST with the caller's own credentials, preserving string-rewrite protection and non-TTY output; set `OCTOPOOL_REST_WRITES=0` to retain native gh.
- Relay bounded, read-only repository GraphQL queries on verified single-repository, read-only GitHub App tokens for public repositories in allowed owners, preserving native response bytes, live defaults, guarded fallback, and existing landing projections; disable the new CLI path with `OCTOPOOL_GRAPHQL_RELAY=0`.

### Upgrade notes

- Upgrade the CLI (`brew upgrade octopool`) to use REST PR writes and the GraphQL read relay. The Worker side is already deployed; older CLIs keep running these commands natively. Set `OCTOPOOL_REST_WRITES=0` or `OCTOPOOL_GRAPHQL_RELAY=0` to opt out.

## 0.9.0 - 2026-09-27

**Highlights:** Cap relay concurrency per machine and per client so one runaway script can't slow everyone, serve string-rewrite policy from a dedicated Durable Object, cache completed Actions job logs and settled runs/PRs far longer, and degrade transient relay storage failures to native `gh` instead of errors.

### Features

- Limit each authenticated caller/client to eight concurrent backend-work requests per pool, matching the CLI's default machine-wide slots, with configurable admission, renewable durable leases, unthrottled fresh cache-only hits, and client-attributed `relay_overloaded` fallbacks.

### Fixes

- Defer terminal job-log completion proof and R2 publication until after the log response, capped at four tasks per isolate without consuming caller backend slots, preserving exact served bytes, proof diagnostics, and cached-log revalidation.
- Accept completed GitHub check-run pages with annotation tables as exact-job log-cache proof, preserving ownership checks and rejecting active or ambiguous evidence.
- Degrade recognized transient relay D1/DO storage and coordination failures to native `gh` with `relay_storage_unavailable`, preserving original logs, fallback audit reasons, and unknown-error failures.
- Reuse valid R2 job logs as completion proof before consulting exact pool-scoped metadata, token-free job pages, or anonymous REST, so collectors share logs without repeated proof calls; validate job ownership and expose proof outcomes in Worker logs.
- Scale cache freshness with object age for plain completed runs (60–600s), closed-unmerged PRs (120–3600s), and open PRs (120–300s), preserving live-read bounds and recording caller max-age in relay audit rows.
- Report local GitHub CLI credential lookup timeouts and cancellations without requesting re-login, preserving the context error and discarding partial credential output.
- Cap concurrent CLI relay reads and policy fetches across processes at eight per user on each machine, configurable with `OCTOPOOL_RELAY_CONCURRENCY`, using crash-safe advisory slots and bounded fail-open waiting.
- Serve string-rewrite policy through a dedicated global Durable Object with a maximum snapshot age of 60 seconds, preserving revision-checked publication, immediate visibility after admin API PUTs, and fail-closed recovery; writes outside the coordinator become visible within 60 seconds.
- Replace the saved login atomically, so a `gh` invocation running during `octopool login` never reads a truncated token and silently falls back to native gh.

### Upgrade notes

- Upgrade the CLI (`brew upgrade octopool`) for per-machine relay slots (`OCTOPOOL_RELAY_CONCURRENCY`), atomic login writes, and credential-timeout messages. Without it, bursts above eight concurrent requests per client fall back to native `gh` on personal quota instead of queueing locally.
- Apply D1 migration `0022_terminal_job_proof.sql` before or with the Worker deploy to index terminal-job proof lookups; no CLI upgrade or cache purge is required.
- Apply D1 migration `0021_audit_requested_max_age.sql` before or with the Worker deploy, before it serves traffic; the new audit inserts require this nullable column. No CLI upgrade, cache purge, or re-login is required.
- Deploy the Worker with Durable Object migration `v2` (`PolicyCoordinator`). No CLI change, D1 schema migration, or policy write fence is required; writes from older Workers, manual D1 edits, and restores are picked up within 60 seconds, and reload failures fail closed.
- Deploy the Worker with the new `BACKEND_ADMISSION` binding and `v3` SQLite Durable Object migration; `CLIENT_BACKEND_CONCURRENCY` defaults to 8. Existing CLIs already retry and handle the overload fallback; no CLI upgrade, D1 migration, cache purge, or re-login is required.

## 0.8.0 - 2026-09-24

**Highlights:** Relay PR comment and commit exports and 100+ job run views through Octopool, retry transient policy failures instead of failing commands, and cut D1 write load on the relay's hot path.

### Features

- Relay public PR comment and commit JSON exports through fixed pooled GraphQL projections, preserving native shapes, local-account authorship, bounded pagination and guarded fallback; reviews remain native because pending reviews are viewer-dependent.

### Fixes

- Complete workflow job lists across up to 10 pages in CLI run view and watch, preserving job order and rejecting inconsistent totals, duplicate IDs, incomplete pages, and mismatched run or head ownership before rendering, while preserving successful jobs reused from earlier attempts.
- Retry transient CLI string-rewrite policy fetch failures up to twice with six-second retry limits while retaining the initial 30-second timeout, bounded Retry-After delays, fresh policy checks, terminal failures, and last-attempt diagnostics.
- Remove inline publication-owner GC from each D1 acquisition, retaining atomic expired-owner takeover and bounded hourly cleanup.
- Throttle advisory anonymous API quota snapshots per isolate and resource, publish exhaustion/reset changes promptly, and schedule persistence outside the response path when a request context is available.

### Upgrade notes

- Upgrade the CLI for run views above 100 jobs and transient policy retries. Deploy the Worker and upgrade the CLI together for pooled PR comments and commits; older Workers, unknown local comment viewers, review exports and collections beyond the supported bounds retain native fallback. No database migration, re-login, or cache purge is required.

## 0.7.3 - 2026-09-23

**Highlights:** Verify release-asset integrity throughout capture and bind cached merge snapshots to their source branches.

### Fixes

- Verify release-asset bytes before, during, and after staging so same-tick mutations with restored timestamps cannot silently change uploads. Thanks @steipete for the report (#167).
- Carry source branch names in public merge snapshots and retire prior cache representations from the canonical query, preserving fresh receipt reads and guarded fallback for older Workers. Thanks @steipete (#169).

### Upgrade notes

- Upgrade the CLI for release-asset integrity checks. Upgrade the CLI and Worker together for source-branch merge snapshots; older Workers retain guarded native fallback. No database migration or cache purge is required.

## 0.7.2 - 2026-09-23

### Fixes

- Allow positive `page` query fields on workflow-run reads, including native `--include` calls, while preserving pagination validation, freshness headers, and string protection.
- Share cached workflow jobs and commit check runs between omitted filters and explicit `filter=latest`, preserving all-execution reads, pagination, identity eligibility and explicit freshness.
- Reuse cached responses across omitted and explicit default GitHub API versions, and serve active workflow filenames from complete cached catalogues while preserving source expiry, explicit freshness, identity eligibility and public visibility.
- Explain when JSON field bundles require native gh and when `--include` selects caller credentials, preserving routing, freshness, protection checks, and native output.

### Upgrade notes

- Upgrade the CLI and deploy both Workers for the pagination repair, routing explanations, and cache reuse improvements. No database migration, re-login, cache purge, or cache lifetime change is required.

## 0.7.1 - 2026-09-21

### Fixes

- Keep pending configuration and caller-membership lookups within one Worker request, preventing unrelated policy reads from hanging on abandoned loads while preserving the shared 30-second cache of settled values.
- Allow single-argument native commands such as `gh browse` through guarded fallback, fixing repository discovery in OpenClaw's `scripts/pr review-init` while retaining string rewriting and unsafe-input rejection.
- Allow protected `gh pr merge --auto --squash` with a full submission head SHA and explicitly sanitized subject/body, retaining private body snapshots, final policy checks, native exit codes, and distinguishable pre-dispatch diagnostics.

## 0.7.0 - 2026-09-21

### Features

- Serve PR merge commit, draft, author, and head-owner projections from the public PR page with `pr-summary-v2`, hydrating login-only identities and retrying incomplete projections through exact relay reads while preserving freshness.
- Read public release tags, URLs, publication times, and draft/prerelease flags from GitHub pages for metadata-only release views, retaining exact API responses for names, raw Markdown, creation times, and release lists.

### Fixes

- Parse manually triggered Actions run timestamps with exact graph evidence, cap list-page hydration at eight cards with its own shared 2500 ms deadline after the normally timed list fetch, and abort failed enrichment without publishing partial lists.
- Report schema and field requirements for invalid guarded REST payloads while preserving rewrite-policy confidentiality and blocked-error compatibility.
- Accept all GitHub REST merge methods and omitted merge defaults under string rewrite protection, resolving and pinning the current PR head when `sha` is omitted.
- Keep supported issue views and complete issue lists readable from public HTML when API quota is exhausted, without requiring unused assignee pagination data; requested labels still require completeness, and assignee/milestone selections retain exact API handling.
- Fall back to guarded local gh sooner on pool cooldowns with one default retry after one second, and cap shim relay read attempts at 20 seconds with configurable timeouts that never retry, preserving no-fallback and watch ownership rules.
- Reuse the shared one-hour workflow catalogue for PR status-check rollups while keeping checks and runs live; retry missing workflow names once live for rollups and ordinary checks, preserving fresh watch confirmation and `OCTOPOOL_FRESH=1`.
- Try available no-quota pages before anonymous API revalidation, skip unusable zero-age body-cache reads while retaining validators and fill ownership, and avoid retrying depleted anonymous quota for Actions completion proof; clarify that GitHub REST 304 validations consume quota.
- Restore token-free page reuse for human Actions run views/lists and watch reads against current GitHub markup, preserve capped list counts as lower bounds, paginate complete job groups, and render skipped jobs without inventing timestamps.
- Read exact Actions events from the run-owned workflow graph and reject ambiguous trigger prose, falling back to REST for the whole list when any hydrated event remains unproven.

### Upgrade notes

- Deploy both Workers and upgrade the CLI for the new PR/release HTML projections, Actions page repairs, and faster guarded fallback. Older CLIs keep working on `pr-summary-v1`. No database migration, re-login, or cache purge is required.

## 0.6.10 - 2026-09-20

### Features

- Relay machine-readable run lists filtered by `--created` through the shared cache, preserving GitHub date/range syntax, explicit freshness, and guarded native fallback.

### Fixes

- Keep explicit GitHub.com API reads on the relay and pool the landing tools' exact public PR CI and merge-snapshot GraphQL queries, preserving live reads by default, opt-in bounded reuse, local protection rules, and upstream failures; viewer-dependent previews retain local credentials.
- Reuse complete raw Actions jobs pages across smaller page sizes without changing REST bodies, source expiry, identity eligibility, or explicit freshness.
- Avoid repeating an anonymous API request after rate-limited cache revalidation, retaining public HTML fallback, live visibility and identity checks, and normal anonymous attempts on later requests.
- Acquire PR check-runs and statuses concurrently to reduce checks, rollup, and watch latency while preserving per-request policy checks, bounded pagination, output order, and terminal errors before native fallback.
- Acquire PR-check Actions runs and workflow catalogues concurrently after validating check identities, reducing metadata latency while preserving complete pagination, workflow associations, lazy skipping, and terminal-error handling.

### Upgrade notes

- Upgrade the CLI and deploy both Workers for pooled landing reads, broader cache reuse, and faster PR-check metadata. Newly routed explicit-host REST and landing GraphQL reads stay fresh by default; advisory reads can opt into bounded reuse. No database migration, re-login, or cache purge is required.

## 0.6.9 - 2026-09-20

### Fixes

- Route PR views requesting `mergeCommit` through the shared relay with fresh merge metadata, preserving native object/null output and avoiding personal-token GraphQL delegation for supported field combinations.
- Reuse fresh raw workflow-list metadata for numeric workflow views, avoiding repeated workflow-name hydration requests while preserving complete REST objects, source expiry, visibility, identity eligibility, and explicit freshness.

### Upgrade notes

- Upgrade the CLI for `mergeCommit` relay coverage and deploy the Workers for workflow-metadata cache reuse. No database migration, re-login, or cache purge is required.

## 0.6.8 - 2026-09-20

### Fixes

- Fail JSON output on short writes or a failed final newline instead of reporting success, and emit quota notices only after complete output.
- Reuse complete short or empty shaped Actions run-list pages for smaller requests, avoiding redundant GitHub fetches while retaining count, pagination, freshness, and filtered-fallback checks.
- Honor `OCTOPOOL_FRESH=1` on direct request GET reads while preserving explicit cache-control headers, string protection, and raw response behavior.
- Keep fresh anonymous run-completion proof usable during pooled identity lookup failures, avoiding extra metadata requests and preserving the existing one-hour completed-attempt jobs cache.
- Reuse eligible bounded-stale responses during transient GitHub server, network, and timeout failures while preserving explicit freshness, cache expiry, quota feedback, and cold-request errors.
- Route machine-readable run lists filtered by commit or event through the shared REST cache, preserving native filter values, protected dispatch, and freshness controls.
- Reuse fresh larger shaped Actions run-list pages for small human-readable requests, preserving the first 25 runs, filtered totals, exact fallback, source expiry, and identity checks without another GitHub fetch.
- Honor explicit cache-age limits for completed Actions logs, checking upstream existence before forced-fresh reads while reusing unchanged log bytes.
- Stop run and PR-check watches immediately on oversized relay responses, avoiding repeated downloads and backoff delays.
- Stop first-page validators from refreshing complete Actions job aggregates without checking later pages, including entries cached by older Workers; single-page validation and existing cache lifetimes remain unchanged.
- Release discarded API and Actions-log redirect bodies before follow-up downloads, existence-probe completion, or redirect rejection, without changing redirect policy, credential handling, or log bytes.

### Upgrade notes

- Upgrade the CLI and deploy the Workers to receive all fixes. No database migration, re-login, or cache purge is required.

## 0.6.7 - 2026-09-19

### Fixes

- Reuse exact filtered workflow-list caches before fetching a missing canonical page, and preserve matching runs through outage fallback, pooled revalidation and coalesced reads.
- Keep pooled cache publication aligned with its normalized upstream query and retire affected custom-media workflow-list entries that could contain unfiltered results.
- Reuse fresh, guarded run metadata to prove completion of the same Actions attempt, preserving the existing one-hour jobs cache when anonymous metadata is unavailable.
- Route explicit REST GET scalar query fields through the shared cache while preserving native typed values, protected dispatch, and fallback for complex inputs.
- Recover interrupted relay reads and transient Cloudflare gateway failures within the existing retry budget, without retrying policy denials or spending local GitHub quota on transport failures.
- Reject oversized JSON responses instead of accepting a valid prefix with an unread suffix.
- Release unsuccessful public HTTP response streams before fallback, including failed enrichment and rejected redirect chains.

### Upgrade notes

- Upgrade the CLI for query-field coverage and HTTP recovery. Deploy the Worker for completion-proof reuse and HTTP stream cleanup. No schema migration or cache lifetime change is required.
- Deploy the Worker for filtered workflow-list recovery. Only shaped run-list keys with non-default JSON media become cold; ordinary JSON and raw REST caches remain warm.

## 0.6.6 - 2026-09-19

### Fixes

- Preserve native GraphQL rate-limit errors and label cached REST quota estimates without presenting their reset times as retry deadlines.
- Keep login and membership refresh available when GraphQL quota is exhausted by accepting identity-bound active organization membership from GitHub REST, while preserving permission denials, retry backoff, and credential protection.
- Reuse fresh pooled cache entries before revalidation and token-free fetches, avoiding redundant GitHub reads while preserving live scope, visibility, and explicit freshness checks.

### Upgrade notes

- Upgrade the CLI for corrected quota diagnostics. Deploy the Worker for enrollment recovery and cache reuse. No database migration or cache TTL change is required.

## 0.6.5 - 2026-09-19

### Fixes

- Allow structurally checked CI run/job retries and workflow-run query fields, announce personal-token GraphQL delegation with low-quota/reset details, and report bounded git-probe failures with explicit repository recovery guidance.
- Match native `gh repo view` owner IDs, owner fields, and visibility values before JSON/jq output, with guarded fallback for incomplete metadata.
- Return the native GraphQL node ID from `gh repo view --json id`, preserving numeric IDs in raw REST API reads and guarded fallback for incomplete repository identities.

### Upgrade notes

- Upgrade the CLI to get bounded CI retries, GraphQL delegation notices, and git-probe diagnostics. The Worker is unchanged in this release, so no deploy and no database migration are required.

## 0.6.4 - 2026-09-14

### Fixes

- Refresh the PR head before collecting checks when `OCTOPOOL_FRESH=1`, so a fresh check read does not use a cached head commit.
- Preserve raw GitHub response bytes without adding a trailing newline or merging opaque paginated bodies as JSON.
- Show cache notices for mutable CI, commit, and Git-ref reads, including hits under `OCTOPOOL_FRESH=1`, and display Worker cache-expiry timestamps correctly.
- Keep paginated commit comparisons separate from unpaged responses in every cache path, including explicit default page sizes.
- Cool down secondary-rate-limited pooled identities across routes for at least 60 seconds, including failures during revalidation and pagination.
- Coalesce concurrent configuration and caller-authentication refreshes while preserving each request's string-protection checks and isolating membership results by transport policy.
- Use exact REST responses for JSON contents reads so symlinks, submodules, file metadata, and links retain GitHub's semantics.
- Limit mutable commit checks, check suites, and statuses to 60 seconds of fresh caching plus at most five minutes of stale fallback, even after completion.
- Accept valid literal Git branch names in protected PR base edits while rejecting checkout-history expressions.
- Record bounded, content-free diagnostics for rejected relay and caller/admin policy requests, including failures before relay auditing begins.
- Report cache-served responses and uncached outcomes in stats and the dashboard instead of claiming GitHub requests saved or fetched; retain the old JSON fields as deprecated aliases for shipped clients.

### Upgrade notes

- Upgrade the CLI and deploy the Worker to receive all fixes. No new D1 migration is required.
- New cache generations retire previous comparison, contents, and commit-CI entries without a cache purge. Initial reads can require fresh upstream requests; ordinary CI reads remain bounded cache reads, so use `OCTOPOOL_FRESH=1` for live evidence.

## 0.6.3 - 2026-09-08

### Fixes

- Support protected PR base changes with `gh pr edit --base` / `-B` and REST pull-request updates, including base-only edits, while retaining branch validation, authoritative rewrite checks, host pinning, and body sanitization.

### Upgrade notes

- Upgrade the CLI to use protected PR base edits. Existing server policies remain in force and no database migration is required.

## 0.6.2 - 2026-09-05

### Fixes

- Allow authoritative policy requests up to 30 seconds so slow connections do not prematurely block guarded GitHub commands; preserve earlier caller deadlines, cancellation, and fail-closed policy checks.
- Add opt-in final PR-merge route, policy, child-outcome, and bounded REST-header diagnostics without changing authentication, merge behavior, or retries or attributing historical failures.
- Identify successful relay `/rate_limit` output as pooled-reader quota rather than native-writer quota or permission proof, preserving JSON stdout and quiet native probes.

### Upgrade notes

- This is a CLI-only patch release; no Worker deployment or database migration is required.

## 0.6.1 - 2026-09-02

### Fixes

- Accept explicit `github.com/OWNER/REPO` selectors in protected releases and shared repository parsing while preserving GitHub.com host pinning and outbound rewrite checks.
- Allow protected PR branch and current-branch reads through checked native fallback, preserving GitHub CLI lookup, output, and exit semantics without loosening numeric relay or lifecycle-write rules.
- Support `gh pr merge --subject` / `-t` with bounded text rewriting and private snapshots while retaining exact-head, immediate squash-only merge restrictions.

### Upgrade notes

- This is a CLI-only patch release; no Worker deployment or database migration is required.

## 0.6.0 - 2026-09-01

### Highlights

- **Protected draft releases with binary assets.** `gh release create --draft --verify-tag` now snapshots local release assets into private staging before native GitHub CLI execution, preserving filenames, order, notes, and bytes on macOS, Linux, and Windows.
- **Smoother everyday maintainer workflows.** Create PRs from the current branch without spelling out `--head` or `--base`, attach files to protected issue edits and comments, preserve contributor credit with squash-merge body files, and clone into nested destinations while retaining native Git flags.
- **More dependable scripts and exports.** Restore native PR, checks, and workflow-run JSON semantics, delegate detail exports that cannot be reconstructed completely, and preserve raw release Markdown, diffs, response bodies, and job-log bytes.
- **Stronger shared-cache and sign-in safety.** Fence superseded cache publishers and repository-visibility proofs, bind membership checks to immutable GitHub accounts, and make enrollment and named-client rotation atomic without silently merging ambiguous accounts.

### CLI and workflow fixes

- Match native PR-list and PR-search lifecycle states, checks deduplication/order/timestamps and JSON exit codes, and workflow-run field defaults, historical attempts, workflow names, and nested job exports.
- Delegate PR selections containing `commits`, `comments`, or `reviews` as a whole instead of returning partial approximations; reject incomplete or inconsistent workflow-job exports before emitting JSON.
- Preserve native repeated-option ownership, CSV fields and labels, signed integer syntax, Boolean assignments, literal jq programs, and unsupported-option delegation. Respect declared JSON versus text input and reject malformed nonempty JSON before dispatch.
- Keep supported `gh run watch` on the relay when reads or pagination fail, without starting a personal-token watcher or printing an incomplete final summary. Reject duplicate job IDs and contradictory run/head metadata across watch, human-view, and machine-export paths. Apply native watch polling floors only after final policy preparation, preserving valid rewritten intervals.
- Explain policy-loader failures with bounded failure classes, observed HTTP status, UTC attempt time, elapsed milliseconds, and an optional validated CF-Ray; never expose credentials, rule content, raw errors, response bodies, or local paths.
- Restrict policy-free help to complete built-in native command paths while preserving authentication hostname shorthand. Protected PR creation accepts `--dry-run` and refuses an inferred head outside a Git branch.
- Preserve exact stdout bytes with native jq 1.7+ on Windows and recognize `octopool.exe` without Unix executable-bit assumptions.

### Cache, authentication, and routing fixes

- Prevent expired or superseded writers from publishing shared cache bodies or public-repository proofs across Worker upgrades. Preserve committed publication ownership and reclaim abandoned owners without adding authority reads to hot cache hits.
- Keep credentials on their intended origin: bind each caller request to one loaded auth snapshot, reject cross-origin redirects and HTTPS downgrades, and select login credentials explicitly for GitHub.com rather than an Enterprise host.
- Verify org membership against the enrolled immutable GitHub account on every page. Reconcile repeated `.local` client-name suffixes without losing token/audit history, and refuse ambiguous account or client families unchanged.
- Route around selected unavailable pooled credentials, include eligible wildcard PATs for explicitly allowed owners, and retain conservative quota/cooldown observations despite delayed responses or storage failures.
- Keep issue events and timelines anonymous-only, reject broadened or malformed repository search scopes, and fail closed on malformed stored pool policies before cache reuse or pooled GitHub access.
- Preserve opaque response, diff, and log bytes, including invalid UTF-8 and leading BOMs. Derive Actions status/trigger metadata from the owning page elements, not arbitrary titles or branch prose.
- Encode generated contents self-links exactly once, require complete Git ref advertisements, and bound PR-state metadata before parsing or caching its proof.
- Cache page-derived closed issues for one hour, keep pending repository statistics uncached, and attribute anonymous replacements and conditional revalidations to the correct backend.
- Reclaim expired coordinator leases and cooldowns in bounded indexed batches. Repair Worker-test isolation after storage eviction and isolate platform auth stores in cross-platform tests.

### Upgrade notes

- **Self-hosters:** apply and verify migrations `0017`–`0020` before deploying the Worker; follow the duplicate-account, client-alias, and publication-owner preflights in [Deployment & Operations](docs/operations.md). Preserve the publication allocator's high-water mark and the new schema guards on rollback. Do not resolve ambiguous accounts by guessing or discarding credentials.
- Cache/public-proof generations and first-use immutable membership verification can increase upstream traffic after rollout. Drain old Worker instances before treating the changes as fully deployed; an in-flight request retains its already-checked policy snapshot.
- **Script authors:** successful nonempty `pr checks --json`/`--jq` exports return 0 regardless of check outcomes; empty checks return 1 without JSON. PR-list states are uppercase and search states remain lowercase. Policy errors retain their generic prefix but append diagnostic fields, so exact full-line stderr comparisons must allow the suffix.
- Release-view cache misses use the anonymous GitHub API to preserve raw Markdown. Unsupported/incomplete native exports still follow guarded delegation, and `OCTOPOOL_NO_FALLBACK=1` rejects typed fallback requests.
- Protected release assets require an existing verified tag and explicit draft creation, with at most 16 files, 1 GiB per file, and 4 GiB total. Assets are opaque, not scanned or certified secret-free; failed uploads can leave a partial remote draft. This does not add automatic publication, rollback, or modeled standalone `release upload` support.

## 0.5.17 - 2026-08-30

### Fixes

- Return native uppercase `OPEN`/`CLOSED` states in issue-view/list JSON before `--jq`, preserving lowercase raw `gh api` REST states.
- Relay PR fork metadata, assignees, and native check-rollup JSON through shared transports to reduce local GitHub quota usage; hydrate repeated fields once and reject inconsistent check/status pagination before output while retaining guarded native fallback.
- Match native PR-view author and label JSON shapes and file change-type enums, sharing author profile hydration and removing REST-only file fields.
- Allow typed attachments on protected `gh issue create` and `gh pr edit` through strict snapshots and inline-reference rewriting, requiring an explicit body for PR attachment edits.
- Allow exact repository branch-protection, ruleset, and applicable branch-rules GETs through freshly policy-checked native gh fallback, preserving caller permissions and encoded branch names without pooled credentials or shared caching.

## 0.5.16 - 2026-08-30

### Fixes

- Preserve native inline Markdown attachment references under strict protection by rewriting matched local destinations to private snapshots before upload while keeping code spans untouched and unsupported reference-style definitions blocked.
- Keep protected `gh repo view owner/repo` targets positional and GitHub.com-validated instead of translating them into an unsupported native `--repo` flag.

## 0.5.15 - 2026-08-30

### Fixes

- Allow structurally validated assignee metadata on strict protected PR/issue creation and metadata-only edits, including native `@me` and `@copilot` values.

## 0.5.14 - 2026-08-30

### Fixes

- Keep best-effort `gh search --repo` filters in GitHub's required `owner/repo` form while retaining GitHub.com host validation and environment pinning.
- Allow structurally validated labels on strict protected PR/issue creation and metadata-only label edits without weakening title/body snapshots.

## 0.5.13 - 2026-08-30

### Fixes

- Allow protected `gh pr create` and `gh pr comment` media attachments by validating paths, rewriting image alt text, and passing immutable private snapshots to native `gh` without weakening strict body filtering.

## 0.5.12 - 2026-08-29

### Fixes

- Keep active string-rewrite protection best-effort for evolving native `gh` commands by filtering visible arguments, declared piped JSON/text, and `--input` snapshots instead of blocking workflow dispatches, job logs, uploads, or newly added flags solely because their command shape is not structurally modeled.

## 0.5.11 - 2026-08-29

### Fixes

- Preserve active string-rewrite protection across maintainer reads and landing workflows by pinning readiness/issue/PR projections, ready/assignee actions, and immediate exact-head squash merges that cannot become auto-merge; reject recognizable policy JSON in every payload string and isolate rule-object parsing from unrelated prose state.
- Honor requested cache-age bounds during upstream outages so live PR reads cannot silently return stale heads, preserve conditional revalidation and ordinary stale availability, and warn about stale responses even under OCTOPOOL_FRESH=1.

## 0.5.10 - 2026-08-28

### Fixes

- Reject native-gh endpoint placeholders under active rewrite policy, guard canonical relay egress and derived probes, and block recognizable active rule JSON in supported submissions while preserving ordinary prose rewrites; existing broad rules matching fixed transport text can now deny additional requests, so review them before upgrading.
- Normalize `gh pr view --json mergeable` to `MERGEABLE`, `CONFLICTING`, or `UNKNOWN` before filtering and `--jq`, preserving raw `gh api` REST values and unsupported-field delegation; scripts relying on older boolean/null output must migrate to explicit enum comparisons.

## 0.5.9 - 2026-08-28

### Changes

- Add file-configured regex replacement and purging with deployment-wide server rules, additive local rules, and fail-closed protection for supported GitHub submissions and relay inputs.
- Require a compatible server policy endpoint for the updated CLI; self-hosters must apply migration 0016 and deploy the Worker before upgrading clients.

## 0.5.8 - 2026-08-28

### Fixes

- Validate Actions run/attempt ownership and summary commit links with standard HTML DOM parsing, reject malformed regions and ambiguous or mismatched patch expansion, and fall back to historical REST heads instead of mutable PR heads; retire contaminated Actions summary cache entries with a server-controlled representation generation, including existing clients and run-list supersets.
- Forward `OCTOPOOL_FRESH=1` on top-level run metadata and jobs hydration through shared relay request construction, preserving explicit cache-control headers and ordinary caching.

## 0.5.7 - 2026-08-26

### Fixes

- Time out stalled GitHub OAuth token exchanges and return a clear login error instead of leaving sign-in hanging (thanks @SebTardif).
- Normalize `gh pr view --json state` to `OPEN`, `CLOSED`, or `MERGED` across public-page and REST reads, keeping draft status separate and field subsets and `--jq` projections consistent.
- Harden GitHub HTML text extraction and docs table-of-contents generation so malformed tag fragments cannot survive text conversion.

## 0.5.6 - 2026-08-13

### Fixes

- Read merge-gate PR fields live instead of from the shared cache: `gh pr view --json` reads containing `headRefOid`, `baseRefOid`, `state`, `merged`, `mergedAt`, `mergeable`, `mergeStateStatus`, or `closedAt` now send `cache-control: max-age=0`. A cached PR entry stays fresh for two minutes while the PR is open, so right after a push it reported the previous head SHA and right after a merge it still reported the PR as open — and `git push` never reaches the relay, so the entry cannot be invalidated when the branch moves.
- Announce cached decision reads: PR, issue, run, and checks routes served from the shared cache print one stderr line naming the route, hit or stale, and when it refreshes, leaving stdout clean for `--json`/`--jq`. Silence with `OCTOPOOL_QUIET_CACHE=1`.
- Add `OCTOPOOL_FRESH=1` to force `cache-control: max-age=0` on every relayed read, and relay an explicit `cache-control` header from `gh api` instead of delegating to local `gh`, so a raw live read no longer spends the caller's own GitHub quota.
- Treat malformed shared-cache rows as misses instead of surfacing relay 500s.
- Fall through to the exact GitHub API when embedded page data is incomplete instead of serving a possibly partial list.
- Target the configured `DB` binding in Wrangler D1 migration and local cache-proof commands so renamed databases keep working with current Wrangler releases.
- Make cache fills outcome-aware at the pool coordinator: followers wake on confirmed shared, edge-only, or failed publication, cold colos reacquire serially without polling D1, and renewable fenced ownership prevents valid upstream work from outliving its lease.
- Keep megabyte-class response bodies (paged run lists, check-run sweeps) out of the shared D1 cache — they stay per-colo edge-cached — so write bursts no longer queue the D1 primary into "overloaded" failures.
- Report Cloudflare backend overload (D1/Durable Object request queues backing up) as typed `relay_overloaded` — `424 fallback_local` on the relay so the shim backs off and delegates to real `gh` — instead of an untyped `internal_error` 500 that dead-ended paged `gh api` bursts.
- Retry transient relay `internal_error` and malformed 502/503/504 responses without falling back to local GitHub quota, preserve correlated request IDs in CLI failures, and log unexpected Worker exceptions safely for diagnosis.
- Continue active `gh run watch` and `gh pr checks --watch` commands through real `gh` only when the relay explicitly requests local fallback, with a visible one-way handoff and exact child exit status.
- Cache negative public-repo proofs so a private repository is proven private once per `PUBLIC_REPO_NEGATIVE_TTL_SECONDS` (default 1h) instead of on every request — the hosted pool was spending 6.5k org-token GitHub calls a week re-proving the same 36 private repos, and each one also cost the caller a full GitHub round trip before being told to fall back. Only definitive answers are cached; rate-limited and inconclusive checks still re-check, and a negative proof never authorizes serving cached content.
- Hand oversized GitHub responses to local `gh` instead of dead-ending the caller: a body over `MAX_RESPONSE_BYTES` now returns `424 fallback_local` rather than a hard `502 github_response_too_large`, which broke ordinary reads like `gh api repos/<owner>/<repo>/actions/runs?per_page=100` on large repositories.
- Fall through to a pooled identity when the anonymous GitHub API exhausts its shared quota instead of sending `user_view` requests to local `gh` while pooled quota remains available.
- Apply `MAX_RESPONSE_BYTES` uniformly to every GitHub route and raise the hosted cap to 4 MiB so already-paid-for responses between 1 MiB and the configured limit are served instead of retried locally.
- Scope permission and SSO 403 cooldowns to the failed route so an identity with remaining quota can continue serving unrelated routes.
- Follow up to three authenticated or anonymous API pages for shaped Actions job reads so matrix runs with up to 300 jobs share one complete cached superset instead of falling back locally after the first 100.
- Fall back from public release pages to the anonymous GitHub API while keeping every release route barred from pooled identities, preventing draft releases from entering shared caches.
- Run `gh api` paths containing GitHub CLI repository-context placeholder segments directly through real `gh`, avoiding guaranteed relay-denial round trips.

### Changes

- Add a caller-scoped `client` filter to the stats API and `octopool stats` so operators can inspect route-level behavior for any of their own clients.
- Cut awaited round trips per relay request — warm 1MB cache hits drop from ~1.0s to ~0.3s: 30s isolate-local cache for caller auth, pool policy, and identity lists (authoritative rechecks still read D1 directly) and public-repo proof TTL raised to 15 minutes in the hosted deployment. Smart Placement was measured and rejected: it relocates execution and the edge cache away from caller colos, slowing this workload 2-3x.
- Move the primary data region to Western North America: new `wnam` D1 database (config, tokens, identities, proofs, and audit history migrated; cache rebuilt) and a relocated pool coordinator, cutting ~140ms of transatlantic latency from every D1/coordinator round trip for US callers.
- Redesign the operator dashboard as an editorial ledger: serif display type, hairline-rule sections, tick-marked rate gauges with low-headroom coloring, and right-aligned tabular numerals.
- Add cacheable anonymous and pooled fallback coverage for immutable annotated tag objects through `GET /repos/{owner}/{repo}/git/tags/{sha}`.

## 0.5.5 - 2026-08-08

### Fixes

- Route underfilled branch/status Actions queries directly to the exact API path because GitHub's filtered public page can hide older matching runs behind a page-sized total.

## 0.5.4 - 2026-08-08

### Fixes

- Fall back to exact Actions queries whenever a shared page cannot fill a requested branch/status filter, even when the public page reports its bounded page size as the total.

## 0.5.3 - 2026-08-08

### Fixes

- Keep rerunnable base Actions runs and job lists short-lived, cache only completed attempt-qualified job lists long-term, share equivalent bounded `gh run view` job variants, and fail over instead of returning partial job pagination.
- Keep closed-but-unmerged PR summaries mutable, share safe hydrated summary/file shapes, and recheck the PR head after file pagination so moving heads fail over instead of mixing revisions.
- Reject incomplete public-page Actions parses instead of returning partial filtered run lists.
- Normalize macOS `.local` client aliases and satisfy the exact `gh api user --jq .login` probe after a quota-free Octopool caller-health check.

## 0.5.2 - 2026-08-08

### Changes

- Serve common repo- and workflow-scoped Actions run-list variants from shared public-page cache entries, and expose bounded backend and fallback-reason stats so operators can separate free web reads from GitHub API and pooled-identity traffic.

## 0.5.1 - 2026-08-02

### Fixes

- Reject expired public-repository proofs immediately during GitHub outage fallback, keeping runtime and D1 authorization checks fail-closed (thanks @luojiyin1987).

## 0.5.0 - 2026-07-18

### Changes

- Prefer validated public page, raw-content, and Git smart HTTP transports before anonymous GitHub API reads, retaining anonymous API and pooled identities as fallbacks.
- Render common non-interactive human-format `gh pr`, `gh run`, and `gh issue` reads from relay-cached REST responses while preserving real `gh` for terminal and unsupported shapes.
- Revalidate expired cache entries with conditional requests so unchanged GitHub responses cost zero rate limit.
- Cache completed Actions job logs in R2 for seven days and serve shaped repo run-list filters from one cached 100-run superset.

## 0.4.7 - 2026-07-17

### Changes

- Follow authoritative GitHub Link pagination through the relay while retaining shape inference for header-less responses.
- Keep bounded `gh api --paginate` and `--slurp` GET reads on the shared relay cache, falling back to real `gh` after 10 pages.

### Fixes

- Make every Octopool subcommand help flag exit successfully with command-specific usage and flag details instead of reporting `flag: help requested`.
- Keep `gh run watch` and `gh pr checks --watch` on relay-cached polling with a 30-second interval floor and backoff to 120 seconds instead of draining personal GitHub API quota.

## 0.4.6 - 2026-07-13

### Changes

- Keep common repo-scoped `gh search issues|prs` reads on the token-free anonymous API and shared cache even when pooled search is disabled, and key hydrated PR file lists by the verified head SHA for longer cache reuse.

## 0.4.5 - 2026-07-13

### Changes

- Route `octopool.dev` into the OpenClaw data plane, relay cached workflow-run attempts, and extend active CI plus PR-head cache bounds to 60 seconds so fleet polling shares one cache without spending the GitHub App budget unnecessarily.

### Fixes

- Make shim installation fail when login-shell startup ordering shadows Octopool, matching the documented login-shell guarantee.

## 0.4.4 - 2026-07-05

### Changes

- Keep up to 16 caller sessions per named client so logging in on a second machine no longer invalidates the first, retire the least recently updated stale session as new client names appear, and attribute relay usage by client in CLI stats and the operator dashboard.

## 0.4.3 - 2026-07-04

### Changes

- Move the OpenClaw deployment to the OpenClaw Foundation Cloudflare account (new D1 database and Worker); `octopool.openclaw.ai` is now attached directly to the new Worker instead of proxying to the old account, and existing callers must re-run `octopool login` once. The `octopool.dev` zone move is still pending.
- Relay `GET /user` as the caller's public profile served token-free, so `gh api user` identity probes stop bouncing to local tokens as `route_denied`.
- Retry transient pool-exhaustion fallbacks (`identities_cooling_down`, `identity_pool_depleted`, `github_identity_depleted`, `github_rate_limited`) against the relay with short backoff before running real `gh`; tune with `OCTOPOOL_RELAY_RETRIES`.
- Serve bounded stale cache entries for token-free-only routes when their public backend is unavailable (`web_only_unavailable`) instead of forcing a local fallback.
- Extend the active workflow-run-list cache TTL from 30s to 45s so concurrent CI polling sessions share cache entries.
- Relay `commits/{ref}` reads (commit view, check-runs, check-suites, status, statuses) for branch and tag names instead of denying non-SHA refs to the personal-token fallback, with short ref-scoped cache TTLs while SHA-shaped paths keep their long immutable TTLs.

### Fixes

- Stop `gh pr checks` from bypassing the shared cache on its PR head-SHA lookup: the relay now honors a `cache-control: max-age=N` request directive that treats fresh entries older than `N` seconds as coalesced misses whose refills write through to the shared cache, and the checks flow uses `max-age=20` so concurrent CI-polling sessions share one upstream PR read instead of each forcing a live fetch.

## 0.4.2 - 2026-07-04

### Fixes

- Diagnose valid `gh auth login --with-token` credentials blocked by exhausted REST scope-check quota, report the reset time, and avoid unnecessary reauthorization without storing the token.

## 0.4.1 - 2026-07-04

### Fixes

- Stop `gh auth status` from sending users through redundant OAuth logins when GitHub's REST scope probe is rate-limited but the active token still authenticates through GraphQL.

## 0.4.0 - 2026-07-02

### Changes

- Add `octopool install-shim` to idempotently install and verify the `gh` shim for interactive, login, and non-interactive zsh processes without overwriting unrelated shell configuration.
- Redesign the operator dashboard as a responsive relay control room with clearer telemetry hierarchy, latency and cache-size metrics, accessible loading/error states, and scroll-safe data tables.
- Split service errors from expected local fallbacks and policy denials, report successful cache-eligible hit rate and coalesced fills, and add seven-day normalized route-key and outcome diagnostics to the dashboard and stats API.
- Add data-center-local edge caching ahead of D1, parallelize independent relay checks, coalesce public-repository proof refreshes, and let successful direct repository-resource reads establish the live public proof without a duplicate GitHub request.

### Fixes

- Use GitHub GraphQL for org-membership verification so exhausted REST core quota cannot disable the relay.
- Fall back to the real GitHub CLI instead of returning partial results when relay-backed PR checks/details or filtered issue lists exhaust the bounded pagination window.
- Reject non-integer `--limit` and `-L` values instead of silently substituting the default limit.
- Reject malformed relay envelopes with missing or unknown body encodings instead of treating them as JSON.
- Give the dashboard account row balanced spacing and full-width alignment below the pool controls on tablet-sized screens.
- Coalesce concurrent identical cache misses through the pool coordinator and raise active Actions run, job, check, and status cache TTLs from 15 to 30 seconds.
- Give failed CLI logins actionable real-`gh` web reauthentication and retry commands instead of an opaque subprocess exit status.
- Let cacheable Actions run lists use the configured 2 MiB response cap instead of failing above the normal 1 MiB route cap.
- Prune audit rows older than the supported 30-day stats window in bounded hourly batches to prevent unbounded D1 growth.
- Prune expired cache entries at their route-specific stale deadlines instead of retaining every payload for 25 hours.

## 0.3.2 - 2026-06-13

### Fixes

- Cache terminal Actions runs/jobs/checks/statuses for one hour with a 24-hour stale fallback, publish cache misses before responding, and prune entries older than the maximum stale window hourly.
- Serve supported top-level Actions/release summaries from public GitHub pages, add public page/raw fallbacks while preserving exact raw REST semantics, and prove public repository visibility from GitHub HTML when API proof quotas are depleted.
- Serve workflow-filtered run lists and top-level `gh run view --json jobs` job/step metadata from public GitHub pages, with bounded parsing and exact API fallback.
- Serve shaped issue views, issue/PR lists, labels, and active workflow lists from token-free GitHub pages when their requested fields are exactly representable.
- Resolve branch and annotated-tag Git refs exactly through Git smart HTTP, and serve bounded PR summaries and workflow views from token-free GitHub pages.
- Let verified OpenClaw org members self-enroll into the default Octopool login pool instead of requiring an admin-created caller grant first.
- Skip legacy Gitcrawl and Octopool `gh` shims when resolving the real GitHub CLI, including copied Windows binaries and invalid `OCTOPOOL_GH_PATH` overrides.
- Disable Sharp's install script so `pnpm install` uses its prebuilt package instead of failing on machines with a global Homebrew `libvips`.

### Documentation

- Add one canonical endpoint matrix for every token-free anonymous API and public web/raw/Git transport, including source URL shapes, limits, and explicit exclusions.

## 0.3.1 - 2026-06-01

### Fixes

- Add `GET /users/:login` to the safe GitHub relay allowlist, including bot logins, and cache sanitized profiles fetched through unauthenticated public GitHub API reads.
- Expand token-free public GitHub API fallbacks across exact JSON read routes, including repo metadata, contents/README, PR and issue subresources, commits/comments, labels, milestones, checks/statuses, Actions run/workflow metadata, branches, tags, topics, community profiles, forks, stargazers, subscribers, Git object reads, languages, contributors, licenses, release assets, and repo-scoped issue/commit search.
- Add public org repository lists, user/gist reads, reactions, assignees, repository search, and top-level cached `gh workflow list/view`, `gh label list`, `gh gist view`, and `gh search repos` coverage.
- Add more token-free public API fallback routes for user followers/following/events/keys, repo-wide issue and PR comments/events, commit pull/check-suite/branch metadata, network events, and repository stats.
- Add token-free public fallback routes for GitHub metadata/license/gitignore APIs, org public events and members, PR review/requested-reviewer detail reads, issue/PR comment and event detail reads, deployments, and commit status aliases.
- Keep `GET /orgs/:org` on local `gh` because live comparison shows authenticated GitHub responses include extra org fields missing from unauthenticated public API responses.

## 0.3.0 - 2026-05-31

### Changes

- Pool safe reads for public repositories from any GitHub owner by default, using explicitly broad `--scope '*'` PAT identities after the public-repo guard while keeping scoped PAT/App identities on their configured owners.
- Fetch public PR diffs, commit/compare diff and patch media, and explicit-ref content files through token-free GitHub web/raw endpoints before spending pooled GitHub API budget, while still writing the shared D1 cache.
- Serve bounded stale cache entries when pooled identities are depleted, cooling down, or rate-limited, and count those responses as saved GitHub requests in stats and dashboard aggregates.
- Route GitHub release list/view reads through Octopool for REST paths and top-level `gh release` JSON commands.
- Raise `gh` shim cache coverage with repo-scoped cached `gh search issues|prs`, hydrated PR detail fields (`files`, `commits`, `comments`, `reviews`), cacheable default `gh pr checks`, and extra PR/issue subresource routes.

### Fixes

- Fall back to the real GitHub CLI when a safe `gh` shim read finds a stale or invalid Octopool caller token.

## 0.2.5 - 2026-05-29

### Fixes

- Add validated PR state discriminators for PR subresource cache keys and richer stats that show saved GitHub calls plus backend request counts.
- Raise cache hit rates with response-aware TTLs for closed PRs/issues, immutable commits, and normalized default GitHub query/header variants while keeping mutable CI reads short-lived.
- Skip Octopool-backed `gh` wrapper scripts when falling back to the real GitHub CLI, avoiding duplicate fallback attempts and warnings.

## 0.2.4 - 2026-05-29

### Fixes

- Add pnpm build-script approvals for esbuild, sharp, and workerd so `pnpm test` and `pnpm check` run without generating placeholder approval config.
- Retry public-repository proof without the verifier token when the verifier is rate-limited, so safe `gh pr`, `gh issue`, and `gh run` reads can still route through Octopool.

## 0.2.3 - 2026-05-28

### Fixes

- Route safe read-shaped `gh` calls through Octopool before local fallback, with an explicit server fallback signal when a route is unsupported, denied by pool policy, private, or the identity pool is depleted.
- Route browser GitHub OAuth through the registered `octopool.dev` callback, then forward back to `octopool.openclaw.ai` so the authoritative website can log in without GitHub rejecting the redirect URI.

## 0.2.2 - 2026-05-28

### Fixes

- Soften the public Homebrew install CTA colors and add a dedicated copy button.
- Fit the install CTA pill to its command so the prompt, text, and copy button sit flush instead of stretching across a fixed 560px box.

### Documentation

- Rewrite the README around the actual pitch: pool an org's GitHub identities and a D1 cache behind one Cloudflare Worker to take read traffic off individual PATs and Apps, with a step-by-step Cloudflare self-deploy section (Worker, D1, Durable Object, secrets, custom domain, caller/identity provisioning, smoke test).
- Lead `docs/index.md` with the same pitch and a self-deploy entry point.
- Add a self-host Cloudflare quickstart to `docs/operations.md` and note that `git push` does not auto-deploy the Worker — only the docs site has a Pages workflow.
- Add `/.well-known/octopool` server discovery, self-host login UX (`octopool login [server]` / `--server`), and `octopool whoami`.
- Split browser hosts so `octopool.openclaw.ai` owns website login through an OpenClaw proxy while `octopool.dev` stays a Homebrew-install landing page.

## 0.2.1 - 2026-05-28

### Fixes

- Explain `octopool login` GitHub token verification failures without dumping raw JSON.
- Harden relay public-repo checks, response normalization, cache-key query ordering, stateless OAuth login state, and GitHub Actions pinning after a DeepSec scan.
- Include GitHub rate-limit reset details when login token verification is rate-limited.

## 0.2.0 - 2026-05-28

### Documentation

- Document Homebrew installation from `openclaw/tap`.
- Reposition README and primary docs around Octopool as a standalone GitHub relay.
- Explain in the README how pooled PAT/App rate budgets stack and how cache hits avoid GitHub quota entirely.
- Document top-level `gh pr`, `gh issue`, `gh run`, and `gh repo` shim coverage.
- Remove the Gitcrawl migration page from Octopool docs; the migration notice belongs in Gitcrawl.

### Features

- Move Worker and Durable Object SQL into a sqlc-validated query catalog with generated D1 query constants.
- Expand the relay allowlist to public repo metadata, PR and issue lists, commits, and workflow metadata.
- Add cached top-level CLI translations for common read-only `gh pr`, `gh issue`, `gh run`, and `gh repo` commands, including conservative `--json` and `--jq` support.
- Add persisted cache hit/miss/bypass metrics, `GET /v1/pools/:pool/stats`, `octopool stats`, and dashboard top-route hit-rate views.

### Fixes

- Redirect public HTTP requests to HTTPS and add HSTS to public HTTPS responses.
- Use the configured GitHub verifier token for public-repository checks while still rejecting token-visible private repositories.
- Serve the landing page by default at `/` and render browser login failures as HTML instead of raw JSON.

## 0.1.0 - 2026-05-27

### Features

- Add the initial Cloudflare-hosted GitHub read relay with D1 schema, Durable Object pool coordination, strict route policy checks, and a Go CLI.
- Add org-gated caller login via `octopool login`, backed by the local GitHub CLI token and hashed Octopool caller tokens stored on disk.
- Add the `octopool gh api` read shim for supported `gh api` routes, with real-`gh` fallback for unsupported routes, mutations, sensitive headers, and unsafe query keys.
- Add a D1 read-through cache for public GitHub reads, including normalized cache keys, response envelopes, audit events, and cache hit/miss metadata.
- Add GitHub App installation identities, Worker-minted installation tokens, selected-repository OpenClaw App setup, and public-repository visibility guards before cache or pooled identity use.
- Add admin provisioning commands for callers and pooled identities, including GitHub App installation IDs and owner/repository scopes.
- Add a GitHub-login-gated operator dashboard for request volume, caller usage, cache totals, recent traffic, pooled identities, and live rate-limit snapshots.
- Add D1-backed website OAuth state, hashed `octopool_session` cookies, `dashboard_role` authorization, logout, `/v1/me`, and org-membership freshness checks for dashboard sessions.
- Add the public `octopool.dev` landing page with the animated octopus app artwork, GitHub sign-in, Dashboard link, and Docs link while preserving JSON health responses for API clients.
- Add the dependency-free docs site at `docs.octopool.dev`, with generated pages for relay, CLI, cache, auth, admin, identities, dashboard, landing, operations, and the Gitcrawl migration.
- Add custom angry-octopus favicons, Apple touch icon, Open Graph/Twitter metadata, and a 1200x630 social card for the docs site and landing page.
- Add GoReleaser packaging for macOS, Linux, and Windows on amd64/arm64, with linker-injected version metadata.
- Add GitHub Actions CI for TypeScript, Go, docs, and snapshot release builds, plus a tag-driven release workflow that publishes changelog-backed GitHub release notes.

### Fixes

- Fix docs-site rendering for wrapped Markdown list items.
- Fix dashboard action label centering across button and link controls.
