---
"@convex-dev/polar": minor
---

**Breaking:** require `@polar-sh/sdk` 1.x (API version `2026-10`). The 0.x SDK
entry points (`@polar-sh/sdk/core.js`, `/funcs/*`, `/webhooks`,
`/models/components/*`) no longer exist.

- Webhook payloads passed to `events` handlers (and the deprecated `on*`
  callbacks) use the SDK's snake_case fields with ISO string timestamps, e.g.
  `event.data.customer_cancellation_reason` instead of
  `event.data.customerCancellationReason`.
- `createCheckoutSession`, `changeSubscription` and `cancelSubscription` return
  snake_case SDK objects.
- Product and subscription records keep their camelCase fields. The component
  stores each benefit’s `properties` as supplied by the Polar SDK. Previously
  synced products can have camelCase keys there, while newly synced or
  refreshed products use Polar’s snake_case keys. During migration, read both
  spellings, for example `properties.role_id ?? properties.roleId` for a
  Discord benefit.
- Set your Polar webhook endpoint's API version to `2026-10`.
- Webhook events with a type unknown to the SDK are acknowledged with 202
  instead of throwing, so Polar doesn't retry them or disable the endpoint.
- Drop the `buffer` and `standardwebhooks` dependencies and the `Buffer`
  polyfill; the 1.x SDK verifies signatures with Web Crypto.
