# Changelog

## 0.10.0

### Minor Changes

- **Breaking:** require `@polar-sh/sdk` 1.x (API version `2026-10`). The 0.x SDK
  entry points (`@polar-sh/sdk/core.js`, `/funcs/*`, `/webhooks`,
  `/models/components/*`) no longer exist.
  - Webhook payloads passed to `events` handlers (and the deprecated `on*`
    callbacks) use the SDK's snake_case fields with ISO string timestamps, e.g.
    `event.data.customer_cancellation_reason` instead of
    `event.data.customerCancellationReason`.
  - `createCheckoutSession`, `changeSubscription` and `cancelSubscription`
    return snake_case SDK objects.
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

### Patch Changes

- Compare Polar billing timestamps across UTC offsets and fractional precisions
  so that older webhooks and catalog syncs cannot overwrite newer updates, and
  trials expire at the correct instant.
  ([#120](https://github.com/convex/polar/issues/120))

## 0.9.4

### Patch Changes

- Add optional `POLAR_ORGANIZATION_TOKEN` and `POLAR_SERVER` component env vars.
  When set, `syncProducts` uses them in place of the values forwarded by the
  client. Requires `convex` 1.43.0 or newer.
  ([#116](https://github.com/convex/polar/issues/116))

  To migrate, bind the env vars in `convex/convex.config.ts`. The `Polar` client
  still needs them too, so keep the deployment env vars:

  ```ts
  const app = defineApp({
    env: {
      POLAR_ORGANIZATION_TOKEN: v.string(),
      POLAR_SERVER: v.optional(
        v.union(v.literal("sandbox"), v.literal("production")),
      ),
    },
  });
  app.use(polar, {
    env: {
      POLAR_ORGANIZATION_TOKEN: app.env.POLAR_ORGANIZATION_TOKEN,
      POLAR_SERVER: app.env.POLAR_SERVER,
    },
  });
  ```

  Existing setups keep working: without the env vars, the component falls back
  to the values passed by the client and logs a deprecation warning.

## 0.9.3

### Patch Changes

- Return the typed component API from the test registration helper.
  ([#107](https://github.com/convex/polar/issues/107))

## 0.9.2

- Update ctx types for convex@1.41+

## 0.9.1

- feat: Add returnUrl parameter to Customer Portal session (#66) @empz

## 0.9.0

- feat: update SDK to version 0.45.0 and add support for new subscription types
  (#50) @candidosales
- feat: Add locale option for generateCheckoutLink method (#47) @candidosales

## 0.8.1

- feat: add typesafe webhook event handlers with full type inference for all 30+
  Polar webhook events
- fix: prevent potential auth token leakage in SDK error logging
- fix: handle "customer already exists" error when users recreate their account

## 0.8.0

- feat: add trial subscription support with lazy checkout mode
- feat: support new Polar price types (custom, seat-based, metered unit) and
  product benefits
- feat: add optional metadata prop to CheckoutLink for passing custom data to
  checkout sessions
- fix: add webhook resilience with upsert semantics and timestamp guards
- fix: generic type parameter in README example
- chore: update dependencies

## 0.7.3

- update scripts and config files

## 0.7.1

- update dependencies and build output

## 0.7.0

- Adds /test and /\_generated/component.js entrypoints
- Drops commonjs support
- Improves source mapping for generated files
- Changes to a statically generated component API
