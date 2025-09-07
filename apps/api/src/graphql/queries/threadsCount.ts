import { prisma } from "@roundhouse/db";
import { builder } from "../builder";
import { ensureAuth } from "../utils";

builder.queryFields((t) => ({
  threadsCount: t.field({
    resolve: async (_root, _args, ctx) => {
      ensureAuth(ctx);
      const count = await prisma.thread.count();
      return count;
    },
    type: "Int"
  })
}));
