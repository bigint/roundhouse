import type { Author } from "@roundhouse/data/discord";
import type { Context } from "hono";
import { setCookie } from "hono/cookie";
import { sign, verify } from "hono/jwt";
import { env } from "@/env";

type JwtPayload = Author & {
  sub: string;
  exp: number;
};

const COOKIE_NAME = "auth_token";
const THIRTY_DAYS_IN_SECONDS = 60 * 60 * 24 * 30;

const cookieOptions = () => {
  const secure = env.WEB_ORIGIN.startsWith("https://");
  const sameSite: "Lax" | "None" = secure ? "None" : "Lax";
  return {
    httpOnly: true as const,
    maxAge: THIRTY_DAYS_IN_SECONDS,
    path: "/",
    sameSite,
    secure
  };
};

export const createSession = async (ctx: Context, user: Author) => {
  const exp = Math.floor(Date.now() / 1000) + THIRTY_DAYS_IN_SECONDS;
  const jwt = await sign({ exp, sub: user.id, ...user }, env.AUTH_SECRET);
  setCookie(ctx, COOKIE_NAME, jwt, cookieOptions());
};

export const clearSession = async (ctx: Context) => {
  const opts = cookieOptions();
  setCookie(ctx, COOKIE_NAME, "", { ...opts, maxAge: 0 });
};

export const getSessionUserFromRequest = async (
  cookie: string
): Promise<Author | null> => {
  try {
    if (!cookie) {
      return null;
    }

    const token = cookie
      .split(";")
      .map((c) => c.trim())
      .map((c) => c.split("="))
      .find(([k]) => k === COOKIE_NAME)?.[1];

    if (!token) {
      return null;
    }

    const payload = (await verify(token, env.AUTH_SECRET)) as JwtPayload;
    if (!payload?.sub) {
      return null;
    }

    return {
      avatarUrl: payload.avatarUrl,
      id: payload.sub,
      username: payload.username
    };
  } catch {
    return null;
  }
};
