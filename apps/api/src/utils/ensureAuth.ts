import type { Author } from "@roundhouse/data/discord";

const ensureAuth = (ctx: { user: Author | null }) => {
  if (!ctx.user) {
    throw new Error("Unauthorized");
  }
  return ctx.user;
};

export default ensureAuth;
