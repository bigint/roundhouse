import { prisma } from "@roundhouse/db";
import ensureAuth from "@/utils/ensureAuth";
import { builder } from "../builder";

builder.queryFields((t) => ({
  threadsCount: t.field({
    resolve: async (_root, _args, ctx) => {
      ensureAuth(ctx);
      return await prisma.thread.count();
    },
    type: "Int"
  })
}));
