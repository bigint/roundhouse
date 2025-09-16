import { Hono } from "hono";
import { clearSession } from "@/services/auth";

const app = new Hono();

app.post("/", async (ctx) => {
  try {
    await clearSession(ctx);
    return ctx.json({ ok: true });
  } catch (error) {
    console.error("[API] Failed to clear session", error);
    return ctx.json({ error: "Failed to log out" }, 500);
  }
});

export default app;
