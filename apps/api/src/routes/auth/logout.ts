import { Hono } from "hono";
import { clearSession } from "@/services/auth";

const app = new Hono();

app.post("/", async (ctx) => {
  await clearSession(ctx);
  return ctx.json({ ok: true });
});

export default app;
