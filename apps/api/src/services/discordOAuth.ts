import { env } from "@/env";

type DiscordTokenResponse = {
  access_token: string;
  token_type: string;
  scope: string;
  expires_in: number;
  refresh_token?: string;
};

export type DiscordUser = {
  id: string;
  username: string;
  avatar: string | null;
  discriminator?: string;
};

export const buildAuthorizeUrl = (redirect?: string) => {
  const state = encodeURIComponent(
    new URL(redirect || env.WEB_ORIGIN).toString()
  );
  const params = new URLSearchParams({
    client_id: env.DISCORD_CLIENT_ID,
    redirect_uri: env.DISCORD_REDIRECT_URI,
    response_type: "code",
    scope: "identify",
    state
  });

  return `https://discord.com/api/oauth2/authorize?${params.toString()}`;
};

export const exchangeCodeForToken = async (
  code: string
): Promise<DiscordTokenResponse> => {
  const body = new URLSearchParams({
    client_id: env.DISCORD_CLIENT_ID,
    client_secret: env.DISCORD_CLIENT_SECRET,
    code,
    grant_type: "authorization_code",
    redirect_uri: env.DISCORD_REDIRECT_URI
  });

  const res = await fetch("https://discord.com/api/oauth2/token", {
    body,
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    method: "POST"
  });

  if (!res.ok) throw new Error("Token exchange failed");
  return (await res.json()) as DiscordTokenResponse;
};

export const fetchDiscordUser = async (
  accessToken: string
): Promise<DiscordUser> => {
  const res = await fetch("https://discord.com/api/users/@me", {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  if (!res.ok) throw new Error("Failed to fetch user");
  return (await res.json()) as DiscordUser;
};

export const discordAvatarUrl = (user: DiscordUser) =>
  user.avatar
    ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png`
    : undefined;

export const safeDecodeRedirectState = (
  state: string | null | undefined,
  fallback: string
) => {
  try {
    return new URL(state ? decodeURIComponent(state) : fallback).toString();
  } catch {
    return fallback;
  }
};
