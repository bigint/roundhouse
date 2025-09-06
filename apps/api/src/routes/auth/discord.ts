import { Hono } from "hono";
import { env } from "@/env";
import { createSession } from "@/services/auth";
import {
  buildAuthorizeUrl,
  discordAvatarUrl,
  exchangeCodeForToken,
  fetchDiscordUser,
  safeDecodeRedirectState
} from "@/services/discordOAuth";

const app = new Hono();

app.get("/", (ctx) =>
  ctx.redirect(
    buildAuthorizeUrl(ctx.req.query("redirect") || env.WEB_ORIGIN),
    302
  )
);

app.get("/callback", async (ctx) => {
  const code = ctx.req.query("code");
  const state = ctx.req.query("state");
  if (!code) return ctx.json({ error: "Missing code" }, 400);

  try {
    const token = await exchangeCodeForToken(code);
    const me = await fetchDiscordUser(token.access_token);

    await createSession(ctx, {
      avatarUrl: discordAvatarUrl(me),
      id: me.id,
      username: me.username
    });

    const redirectTo = safeDecodeRedirectState(state, env.WEB_ORIGIN);
    return ctx.redirect(redirectTo, 302);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "OAuth callback failed";
    const status = message.includes("Token exchange") ? 502 : 500;
    return ctx.json({ error: message }, status);
  }
});

export default app;
