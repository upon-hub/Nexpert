/**
 * Users routes: GET /me. Requires auth.
 */
import { Hono } from "hono";
import type { Bindings } from "../types.js";
import type { AuthVariables } from "../middleware/requireAuth.js";

type Env = { Bindings: Bindings; Variables: AuthVariables };

export const usersRouter = new Hono<Env>().get("/me", async (c) => {
  const user = c.get("user");
  return c.json({
    id: user.id,
    email: user.email,
    name: user.name,
    accountType: user.accountType,
    subscriptionTier: user.subscriptionTier,
  });
});
