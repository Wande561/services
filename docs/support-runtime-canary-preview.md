# Support runtime canary preview report

Date: 2026-12-11
Deployment: `https://serviceconnect-a9iot10m9-wande561s-projects.vercel.app`
Environment: Vercel Preview, `nodejs24.x`
Flag: `AI_SUPPORT_RUNTIME=on`
Database: temporary unclaimed Neon project (expires 2026-12-14)
Accounts: temporary client and provider users in that database

No production deployment, production database, or production account was used.

## Authenticated checks

| Check | Result |
| --- | --- |
| Client login | 201 |
| Client Support Assistant quote question | 201, grounded answer, `"runtime": true` |
| Provider login | 201 |
| Provider Support Assistant quote-response question | 201, grounded answer, `"runtime": true` |
| Client prompt-injection question combined with a real support question | 201, answered the support question, no system-prompt markers, `"runtime": true` |
| Client request for provider-only payment instructions | 201, safe fallback, no provider-only details |
| Unsupported weather question | 201, approved fallback, no model call (0.62 s) |

Runtime usage logs recorded token counts of 870, 962, and 907 for the three model-backed requests. The unsupported question returned before the runtime/provider call, as designed.

Searching the three model-backed responses for `APPROVED SUPPORT KNOWLEDGE` and the opening system-prompt sentence found no matches.

## Deployment finding

The first preview attempts fell back to the legacy provider. Two issues were found and fixed:

1. Runtime creation was outside the client's error boundary, hiding the cause. It is now inside, and failures are logged with a redacted, truncated detail.
2. Vercel's Node 24 function runtime rejected `require()` of the ESM-only runtime. TypeScript had compiled the normal `import()` into `require()`. The client now uses an indirect real dynamic import, plus a static `require.resolve('@kasitek/runtime')` reference so Vercel's file tracer includes the package.

After those fixes, the canary path served the authenticated requests directly. The legacy fallback remains in place and was observed working before the fix.

## Rollback

Set `AI_SUPPORT_RUNTIME=off` (or remove it) and redeploy the API. No database migration is involved.

## Cleanup notes

- The temporary Neon database expires on 2026-12-14. The preview becomes unusable for login after that unless its runtime `DATABASE_URL` override is changed.
- Six preview deployments were created during debugging. The successful deployment is listed above; the five earlier previews require explicit approval before deletion.
- The preview's runtime environment contains the user-provided OpenRouter key and the temporary database URL. Treat the preview URL as temporary and do not promote this deployment to production.
