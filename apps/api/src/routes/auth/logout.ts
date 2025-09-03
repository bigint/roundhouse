import type { Context } from "hono";
import { env } from "@/env";
import { destroySession } from "@/services/auth";

const logout = async (ctx: Context) => {
  destroySession(ctx);
  const accept = ctx.req.header("accept") || "";
  if (accept.includes("application/json")) return ctx.json({ success: true });
  const redirect = ctx.req.query("redirect");
  const url = (() => {
    try {
      return new URL(redirect || env.WEB_ORIGIN).toString();
    } catch {
      return env.WEB_ORIGIN;
    }
  })();
  return ctx.redirect(url, 302);
};

export default logout;
