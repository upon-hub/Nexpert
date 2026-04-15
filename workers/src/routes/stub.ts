/**
 * Stub routes for groups not yet ported: return 501. Do not expose legacy API URL to clients.
 */
import { Hono } from "hono";
import type { Bindings } from "../types.js";

export function stubRouter(path: string): Hono<{ Bindings: Bindings }> {
  const app = new Hono<{ Bindings: Bindings }>();
  app.all("*", (c) => {
    return c.json(
      { error: "Not implemented in Worker", path },
      501
    );
  });
  return app;
}
