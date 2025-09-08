import { prisma } from "@roundhouse/db";
import { snowflakeSchema } from "@/utils/constants";
import ensureAuth from "@/utils/ensureAuth";
import sendDiscordMessage from "@/utils/sendDiscordMessage";
import { builder } from "../builder";
import { PriorityEnum } from "../types";

builder.mutationFields((t) => ({
  setThreadPriority: t.field({
    args: {
      priority: t.arg({ required: true, type: PriorityEnum }),
      threadId: t.arg.id({ required: true, validate: snowflakeSchema })
    },
    resolve: async (_root, args, ctx) => {
      ensureAuth(ctx);
      try {
        const id = String(args.threadId);
        await Promise.all([
          prisma.thread.update({
            data: { priority: args.priority },
            where: { id }
          }),
          sendDiscordMessage(id, `*Priority set to ${args.priority}*`, {
            description: `The thread priority has been updated to ${args.priority}.`,
            title: "Thread Priority Updated"
          })
        ]);

        return true;
      } catch {
        return false;
      }
    },
    type: "Boolean"
  })
}));
