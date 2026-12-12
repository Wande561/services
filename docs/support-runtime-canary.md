# Support runtime canary

`AI_SUPPORT_RUNTIME` is an opt-in canary for running the **read-only Support Assistant** through [`@kasitek/runtime`](https://github.com/Kasitek-Labs/runtime). It is intentionally narrower than the runtime trial: the Provider Assistant, bookings, quotes, messages, payments, verification, and all write paths are unchanged.

## Scope

- Only the Support Assistant (`/ai/support/chat`) uses the runtime path.
- Approved support knowledge is still selected by `SupportKnowledgeService` and preloaded into the existing `supportSystemPrompt`; no knowledge tool is exposed to the model.
- The runtime run is bounded to one turn and exposes no tools. It has no database access and cannot change accounts, bookings, quotes, messages, payments, or verification records.
- If the runtime fails, times out, or returns an incomplete run, `SupportService` falls back to the existing provider client. If that also fails, the existing offline guide is used.

## Enable

Set the API environment variable:

```text
AI_SUPPORT_RUNTIME=on
```

Leave it unset or `off` for the legacy path. The API must run on Node.js 24 (the project's selected version). No database migration is required.

## Verify

From `src/api`:

```bash
npm test
```

The suite includes runtime feature-flag, configuration, no-tools, role-scoped knowledge, fallback, and legacy-path tests.

### Vercel ESM note

Vercel's Node function runtime rejected a direct `require()` of the ESM-only runtime, even on Node.js 24. The client therefore loads the package with a real dynamic `import()` and keeps a static `require.resolve('@kasitek/runtime')` reference so Vercel's file tracer includes the package in the function bundle. This was verified in an authenticated Node.js 24 preview: the usage log recorded `"runtime": true` for client and provider support requests. See [support-runtime-canary-preview.md](support-runtime-canary-preview.md) for the deployment report.

After deploying with the flag on:

1. Confirm the API build uses Node.js 24.
2. Ask an authenticated client a support question such as “How do I request a quote?”.
3. Check API logs for token usage and `runtime: true`. A `Support runtime unavailable; using the legacy provider` warning means the request was served by the fallback path.
4. Re-run the authenticated preview checks in [support-runtime-canary-preview.md](support-runtime-canary-preview.md) against a preview or staging URL, and point the Evals suite at the deployed assistant before widening use.

## Roll back

Set `AI_SUPPORT_RUNTIME=off` (or remove it) and redeploy the API. The legacy provider path is restored without data changes.

## Known differences

- The existing OpenAI client uses the Responses API. The runtime uses its `openai-responses` preset for OpenAI to preserve that protocol; OpenRouter and Anthropic use the runtime's Chat Completions and Messages presets.
- Conversation history remains process-local in `SupportConversationService`; the canary does not add persistent memory or shared session storage.
- This canary does not add durable execution, multi-agent orchestration, or the Agents platform.

See [DEPLOYMENT.md](../DEPLOYMENT.md) for the environment-variable table and release order.
