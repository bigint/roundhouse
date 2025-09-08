import { prisma } from "@roundhouse/db";
import { builder } from "../builder";
import { PriorityEnum, StatusEnum } from "../types";
import { ensureAuth } from "../utils";

builder.queryFields((t) => ({
  threadsCount: t.field({
    args: {
      priority: t.arg({ type: PriorityEnum }),
      status: t.arg({ type: StatusEnum })
    },
    resolve: async (_root, args, ctx) => {
      ensureAuth(ctx);
      const where: any = {};
      if (args.status) where.status = args.status as any;
      if (args.priority) where.priority = args.priority;
      return await prisma.thread.count({ where });
    },
    type: "Int"
  })
}));
