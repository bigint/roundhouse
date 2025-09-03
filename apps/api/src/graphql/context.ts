import type { Author } from "@roundhouse/data/discord";
import type { Context } from "hono";
import { getSessionUser } from "@/services/auth";

export type GraphQLContext = {
  user: Author | null;
  hono: Context;
};

export const buildContext = async (hono: Context): Promise<GraphQLContext> => {
  const user = await getSessionUser(hono);
  return { hono, user };
};
