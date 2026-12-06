# Love votes on GitHub Pages

Compact heart-and-count buttons sit beside the article metadata and beside “Thanks for reading.” Both share one vote state and stay synchronized. The Thoughts listing fetches shared counts in one request. The site remains a static export; only the browser contacts Supabase. Reading does not create an anonymous user. The first vote signs the reader in anonymously and stores that session in the browser.

## Setup

1. Authenticate the Supabase MCP server in OpenCode (`/mcps` → supabase → sign in).
2. The migration `supabase/migrations/20261206102906_thought_loves.sql` has already been applied to project `rrvnhciwztqsephwgbco`. Do not reapply it. For a new project, apply it using MCP or the Supabase SQL Editor.
3. Enable **Anonymous sign-ins** under Supabase Authentication settings. Keep Auth's IP-based sign-up rate limits enabled. For stronger protection, add Turnstile/CAPTCHA and pass the token when signing in; the current UI does not implement a CAPTCHA challenge.
4. Put the project's **publishable** key in `.env` as `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. The URL is already filled in. A legacy public `anon` key also works. Never use a secret/service-role key.
5. In GitHub repository Settings → Secrets and variables → Actions, create the secret `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` with the same public key. Optionally set the variable `NEXT_PUBLIC_SUPABASE_URL`. The deployment workflow passes these at build time. Local `.env` is ignored by Git and is not uploaded to GitHub Actions.
6. Build and deploy. Public keys are intentionally embedded in the browser bundle; `.env` does not make `NEXT_PUBLIC_*` values private. Missing configuration leaves the heart disabled, not a fake local vote counter.

## Database protections

- `thought_loves` has a composite primary key: one vote per article per authenticated identity.
- RLS is enabled and direct table access is revoked. Clients can only call two narrowly scoped functions: public counts/own state, and an authenticated set-state operation.
- RPCs use a pinned empty search path and explicit grants. Voter IDs are never exposed. The mutation gets the identity from `auth.uid()`, never client input.
- Only slugs registered in `love_articles` can receive votes. Register new published articles with `insert into public.love_articles(slug) values ('your-article-slug');`. Do not register drafts.
- The database serializes changes per identity and permits at most one change per two seconds and 20 per minute across all articles. Idempotent retries do not add votes or consume another change.
- This is identity-based throttling, not a global/IP-based anti-bot system. New browsers/devices or cleared storage can create new identities. Supabase Auth's sign-up throttling helps; CAPTCHA is recommended before promoting the site widely.
- Don't delete anonymous users automatically without considering that cascading deletion also removes their votes.

Counts update on page load; they are not a live subscription. A successful vote updates the local button immediately from the saved database response. Network failures show a retry message and never pretend a vote succeeded.

## Verification

Run `npm run build` and `npm run test:thought-loves`. The browser test starts and stops its own static preview and mocks Supabase, so it doesn't create real votes/users. It covers signing in only on interaction, persistence across reloads, unlove, throttling errors, read retry, listing request batching, mobile layout, and accessibility.

Security advisors may flag the intentionally public `get_thought_loves` security-definer RPC and the authenticated mutation. Their elevated access is limited to these validated operations, with no voter identity output and no caller-supplied user ID. RLS-without-policy notices are intentional: no role has direct table access. Review these findings using [Supabase's function-execution guidance](https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable) rather than granting table access to silence the notices. Any unrelated project findings are not changed by this feature.
