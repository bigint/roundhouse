import { prisma } from "@roundhouse/db";
import { builder } from "../builder";
import { ensureAuth } from "../utils";

builder.queryFields((t) => ({
  threadsCount: t.field({
    resolve: async (_root, _args, ctx) => {
      ensureAuth(ctx);
      return await prisma.thread.count();
    },
    type: "Int"
  })
}));
