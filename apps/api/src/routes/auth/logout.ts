import { Hono } from "hono";
import { clearSession } from "@/services/auth";

const app = new Hono();

app.post("/", async (ctx) => {
  await clearSession(ctx);
  return ctx.json({ ok: true });
});

app.get("/", async (ctx) => {
  await clearSession(ctx);
  const redirect = ctx.req.query("redirect");
  if (redirect) {
    return ctx.redirect(redirect, 302);
  }
  return ctx.json({ ok: true });
});

export default app;
