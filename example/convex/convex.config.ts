import { defineApp } from "convex/server";
import { v } from "convex/values";
import polar from "@convex-dev/polar/convex.config";

const app = defineApp({
  env: {
    POLAR_ORGANIZATION_TOKEN: v.optional(v.string()),
    POLAR_WEBHOOK_SECRET: v.optional(v.string()),
    POLAR_SERVER: v.optional(
      v.union(v.literal("sandbox"), v.literal("production")),
    ),
  },
});
app.use(polar, {
  httpPrefix: "/polar",
  env: {
    POLAR_ORGANIZATION_TOKEN: app.env.POLAR_ORGANIZATION_TOKEN,
    POLAR_SERVER: app.env.POLAR_SERVER,
    POLAR_WEBHOOK_SECRET: app.env.POLAR_WEBHOOK_SECRET,
  },
});

export default app;
