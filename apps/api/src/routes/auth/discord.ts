import { Hono } from "hono";
import { env } from "@/env";
import { createSession } from "@/services/auth";
import createErrorResponse from "@/utils/createErrorResponse";

const OAuthErrorCode = {
  CallbackFailed: "OAUTH_CALLBACK_FAILED",
  MissingCode: "OAUTH_MISSING_CODE",
  TokenExchangeFailed: "OAUTH_TOKEN_EXCHANGE_FAILED",
  UserFetchFailed: "OAUTH_USER_FETCH_FAILED"
} as const;

const app = new Hono();

app.get("/", (ctx) => {
  const state = encodeURIComponent(
    new URL(ctx.req.query("redirect") || env.WEB_ORIGIN).toString()
  );

  const params = new URLSearchParams({
    client_id: env.DISCORD_CLIENT_ID,
    redirect_uri: env.DISCORD_REDIRECT_URI,
    response_type: "code",
    scope: "identify",
    state
  });

  return ctx.redirect(
    `https://discord.com/api/oauth2/authorize?${params.toString()}`,
    302
  );
});

app.get("/callback", async (ctx) => {
  const code = ctx.req.query("code");
  const state = ctx.req.query("state");
  if (!code) {
    return ctx.json(
      createErrorResponse("Missing code", { code: OAuthErrorCode.MissingCode }),
      400
    );
  }

  try {
    const body = new URLSearchParams({
      client_id: env.DISCORD_CLIENT_ID,
      client_secret: env.DISCORD_CLIENT_SECRET,
      code,
      grant_type: "authorization_code",
      redirect_uri: env.DISCORD_REDIRECT_URI
    });

    const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
      body,
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      method: "POST"
    });

    if (!tokenRes.ok) {
      return ctx.json(
        createErrorResponse("Token exchange failed", {
          code: OAuthErrorCode.TokenExchangeFailed
        }),
        502
      );
    }

    const tokenJson = (await tokenRes.json()) as {
      access_token: string;
    };

    const meRes = await fetch("https://discord.com/api/users/@me", {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` }
    });

    if (!meRes.ok) {
      return ctx.json(
        createErrorResponse("Failed to fetch user", {
          code: OAuthErrorCode.UserFetchFailed
        }),
        502
      );
    }

    const me = (await meRes.json()) as {
      id: string;
      username: string;
      avatar: string | null;
    };

    await createSession(ctx, {
      avatarUrl: me.avatar
        ? `https://cdn.discordapp.com/avatars/${me.id}/${me.avatar}.png`
        : undefined,
      id: me.id,
      username: me.username
    });

    const redirectTo = (() => {
      try {
        return new URL(
          state ? decodeURIComponent(state) : env.WEB_ORIGIN
        ).toString();
      } catch {
        return env.WEB_ORIGIN;
      }
    })();

    return ctx.redirect(redirectTo, 302);
  } catch {
    return ctx.json(
      createErrorResponse("OAuth callback failed", {
        code: OAuthErrorCode.CallbackFailed
      }),
      500
    );
  }
});

export default app;
