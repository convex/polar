---
"@convex-dev/polar": patch
---

Add optional `POLAR_ORGANIZATION_TOKEN` and `POLAR_SERVER` component env vars.
When set, `syncProducts` uses them in place of the values forwarded by the
client. Requires `convex` 1.43.0 or newer. (#116)

To migrate, bind the env vars in `convex/convex.config.ts`. The `Polar` client
still needs them too, so keep the deployment env vars:

```ts
const app = defineApp({
  env: {
    POLAR_ORGANIZATION_TOKEN: v.string(),
    POLAR_SERVER: v.optional(v.string()),
  },
});
app.use(polar, {
  env: {
    POLAR_ORGANIZATION_TOKEN: app.env.POLAR_ORGANIZATION_TOKEN,
    POLAR_SERVER: app.env.POLAR_SERVER,
  },
});
```

Existing setups keep working: without the env vars, the component falls back to
the values passed by the client and logs a deprecation warning.
