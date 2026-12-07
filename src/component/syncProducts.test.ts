/// <reference types="vite/client" />
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { convexTest } from "convex-test";
import schema from "./schema.js";
import { api } from "./_generated/api.js";

const mocks = vi.hoisted(() => ({
  polarCoreOptions: [] as unknown[],
  productsList: vi.fn(),
}));

vi.mock("@polar-sh/sdk/core.js", () => ({
  PolarCore: class {
    constructor(options: unknown) {
      mocks.polarCoreOptions.push(options);
    }
  },
}));

vi.mock("@polar-sh/sdk/funcs/productsList.js", () => ({
  productsList: mocks.productsList,
}));

const modules = import.meta.glob("./**/*.ts");

let warn: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  mocks.polarCoreOptions.length = 0;
  mocks.productsList.mockResolvedValue({
    value: { result: { items: [], pagination: { maxPage: 1 } } },
  });
  vi.stubEnv("POLAR_ORGANIZATION_TOKEN", "");
  vi.stubEnv("POLAR_SERVER", "");
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const deprecationWarning = expect.stringContaining(
  "Set POLAR_ORGANIZATION_TOKEN as component env",
);

async function sync(args: {
  polarAccessToken?: string;
  server?: "sandbox" | "production";
}) {
  await convexTest(schema, modules).action(api.lib.syncProducts, args);
  return mocks.polarCoreOptions[0];
}

describe("syncProducts credentials", () => {
  test("uses the component env when the client sends nothing", async () => {
    vi.stubEnv("POLAR_ORGANIZATION_TOKEN", "env-token");
    vi.stubEnv("POLAR_SERVER", "production");
    expect(await sync({})).toEqual({
      accessToken: "env-token",
      server: "production",
    });
    expect(warn).not.toHaveBeenCalled();
  });

  test("prefers the component env over the forwarded values", async () => {
    vi.stubEnv("POLAR_ORGANIZATION_TOKEN", "env-token");
    vi.stubEnv("POLAR_SERVER", "production");
    expect(
      await sync({ polarAccessToken: "client-token", server: "sandbox" }),
    ).toEqual({ accessToken: "env-token", server: "production" });
    expect(warn).not.toHaveBeenCalled();
  });

  test("uses the forwarded server when POLAR_SERVER isn't bound", async () => {
    // e.g. a production app that binds only the token.
    vi.stubEnv("POLAR_ORGANIZATION_TOKEN", "env-token");
    expect(await sync({ server: "production" })).toEqual({
      accessToken: "env-token",
      server: "production",
    });
  });

  test("defaults to sandbox", async () => {
    vi.stubEnv("POLAR_ORGANIZATION_TOKEN", "env-token");
    expect(await sync({})).toEqual({
      accessToken: "env-token",
      server: "sandbox",
    });
  });

  test("falls back to the forwarded token with a warning", async () => {
    expect(
      await sync({ polarAccessToken: "client-token", server: "sandbox" }),
    ).toEqual({ accessToken: "client-token", server: "sandbox" });
    expect(warn).toHaveBeenCalledWith(deprecationWarning);
  });

  test("throws when no token is set anywhere", async () => {
    await expect(sync({ server: "sandbox" })).rejects.toThrow(
      "POLAR_ORGANIZATION_TOKEN is not set",
    );
  });

  test("rejects an invalid POLAR_SERVER", async () => {
    vi.stubEnv("POLAR_ORGANIZATION_TOKEN", "env-token");
    vi.stubEnv("POLAR_SERVER", "prod");
    await expect(sync({})).rejects.toThrow(
      'POLAR_SERVER must be "sandbox" or "production"',
    );
  });

  test("old-style calls with required args still validate", async () => {
    vi.stubEnv("POLAR_ORGANIZATION_TOKEN", "env-token");
    await convexTest(schema, modules).mutation(api.lib.updateProducts, {
      polarAccessToken: "old-token",
      products: [],
    });
    expect(
      await sync({ polarAccessToken: "old-token", server: "sandbox" }),
    ).toEqual({ accessToken: "env-token", server: "sandbox" });
  });
});
