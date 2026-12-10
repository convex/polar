import { httpRouter } from "convex/server";
import { api } from "./_generated/api.js";
import { env, httpAction } from "./_generated/server.js";
import { handleWebhook } from "./webhook.js";

const http = httpRouter();
http.route({
  path: "/events",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const secret = env.POLAR_WEBHOOK_SECRET;
    if (!secret)
      throw new Error(
        "Set POLAR_WEBHOOK_SECRET in the Polar component environment.",
      );
    return handleWebhook(request, secret, ctx, api.lib);
  }),
});
export default http;
