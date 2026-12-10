import { defineComponent } from "convex/server";
import { v } from "convex/values";

export default defineComponent("polar", {
  env: {
    POLAR_ORGANIZATION_TOKEN: v.optional(v.string()),
    POLAR_WEBHOOK_SECRET: v.optional(v.string()),
    POLAR_SERVER: v.optional(
      v.union(v.literal("sandbox"), v.literal("production")),
    ),
  },
});
