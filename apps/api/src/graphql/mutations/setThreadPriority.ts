import { prisma } from "@roundhouse/db";
import { snowflakeSchema } from "@/utils/constants";
import { builder } from "../builder";
import { PriorityEnum } from "../types";
import { ensureAuth } from "../utils";

builder.mutationFields((t) => ({
  setThreadPriority: t.field({
    args: {
      priority: t.arg({ required: true, type: PriorityEnum }),
      threadId: t.arg.id({ required: true, validate: snowflakeSchema })
    },
    resolve: async (_root, args, ctx) => {
      ensureAuth(ctx);
      try {
        await prisma.thread.update({
          data: { priority: args.priority as any },
          where: { id: String(args.threadId) }
        });

        return true;
      } catch {
        return false;
      }
    },
    type: "Boolean"
  })
}));
