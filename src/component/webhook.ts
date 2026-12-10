import { webhooks } from "@polar-sh/sdk/2026-10";
import type { FunctionReference } from "convex/server";
import {
  convertToDatabaseProduct,
  convertToDatabaseSubscription,
  type ActionCtx,
} from "./util.js";

type StoreMutation<Args extends Record<string, unknown>> = FunctionReference<
  "mutation",
  "internal" | "public",
  Args
>;

export async function handleWebhook(
  request: Request,
  secret: string,
  ctx: ActionCtx,
  lib: {
    updateSubscription: StoreMutation<{
      subscription: ReturnType<typeof convertToDatabaseSubscription>;
    }>;
    updateProduct: StoreMutation<{
      product: ReturnType<typeof convertToDatabaseProduct>;
    }>;
  },
  onEvent?: (event: webhooks.WebhookPayload) => Promise<void>,
): Promise<Response> {
  if (!request.body) throw new Error("No body");
  const body = await request.text();
  const headers = Object.fromEntries(request.headers.entries());
  let event: webhooks.WebhookPayload;
  try {
    event = await webhooks.validateEvent(body, headers, secret);
  } catch (error) {
    if (error instanceof webhooks.PolarWebhookVerificationError) {
      console.error(error);
      return new Response("Forbidden", { status: 403 });
    }
    if (error instanceof webhooks.PolarWebhookUnknownTypeError) {
      return new Response("Ignored", { status: 202 });
    }
    throw error;
  }

  switch (event.type) {
    case "subscription.created":
    case "subscription.updated":
      await ctx.runMutation(lib.updateSubscription, {
        subscription: convertToDatabaseSubscription(event.data),
      });
      break;
    case "product.created":
    case "product.updated":
      await ctx.runMutation(lib.updateProduct, {
        product: convertToDatabaseProduct(event.data),
      });
      break;
  }
  await onEvent?.(event);
  return new Response("Accepted", { status: 202 });
}
