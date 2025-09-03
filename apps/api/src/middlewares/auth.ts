import type { Context, Next } from "hono";
import { getSessionUser } from "@/services/auth";

const authMiddleware = async (ctx: Context, next: Next) => {
  const user = await getSessionUser(ctx);

  if (!user) {
    return ctx.json({ error: "Unauthorized" }, 401);
  }

  return next();
};

export default authMiddleware;
