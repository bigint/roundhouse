import { RoundhouseEvent } from "@roundhouse/data/constants";
import { prisma } from "@roundhouse/db";
import { publish as publishToRedis } from "@roundhouse/redis";
import { snowflakeSchema } from "@/utils/constants";
import ensureAuth from "@/utils/ensureAuth";
import mapThreadFromDb from "@/utils/mapThreadFromDb";
import sendDiscordMessage from "@/utils/sendDiscordMessage";
import { builder } from "../builder";
import { PriorityEnum, ThreadRef } from "../types";

builder.mutationFields((t) => ({
  setThreadPriority: t.field({
    args: {
      priority: t.arg({ required: true, type: PriorityEnum }),
      threadId: t.arg.id({ required: true, validate: snowflakeSchema })
    },
    nullable: true,
    resolve: async (_root, args, ctx) => {
      ensureAuth(ctx);
      try {
        const id = String(args.threadId);
        await sendDiscordMessage(id, `*Priority set to ${args.priority}*`, {
          description: `The thread priority has been updated to ${args.priority}.`,
          title: "Thread Priority Updated"
        });

        const updated = await prisma.thread.update({
          data: { priority: args.priority },
          include: {
            _count: { select: { messages: true } },
            messages: {
              include: { author: true },
              orderBy: { createdAt: "desc" },
              take: 1
            }
          },
          where: { id }
        });

        if (updated) {
          const thread = mapThreadFromDb(updated as any);
          await publishToRedis({
            thread,
            type: RoundhouseEvent.ThreadUpdate
          });
          return thread;
        }

        return null;
      } catch {
        return null;
      }
    },
    type: ThreadRef
  })
}));
