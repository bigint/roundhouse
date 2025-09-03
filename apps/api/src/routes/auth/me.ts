import type { Context } from "hono";
import { getSessionUser } from "@/services/auth";

const me = async (ctx: Context) => {
  const user = await getSessionUser(ctx);

  if (!user) {
    return ctx.json({ user: null }, 200);
  }

  return ctx.json({ user }, 200);
};

export default me;
