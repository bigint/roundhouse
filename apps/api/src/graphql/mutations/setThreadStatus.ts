import { RoundhouseEvent } from "@roundhouse/data/constants";
import { Status } from "@roundhouse/data/discord";
import { prisma } from "@roundhouse/db";
import { publish as publishToRedis } from "@roundhouse/redis";
import { getDiscordClient } from "@/services/discordClient";
import { snowflakeSchema } from "@/utils/constants";
import ensureAuth from "@/utils/ensureAuth";
import mapThreadFromDb from "@/utils/mapThreadFromDb";
import sendDiscordMessage from "@/utils/sendDiscordMessage";
import { builder } from "../builder";
import { StatusEnum, ThreadRef } from "../types";

builder.mutationFields((t) => ({
  setThreadStatus: t.field({
    args: {
      status: t.arg({ required: true, type: StatusEnum }),
      threadId: t.arg.id({ required: true, validate: snowflakeSchema })
    },
    nullable: true,
    resolve: async (_root, args, ctx) => {
      ensureAuth(ctx);
      try {
        const id = String(args.threadId);
        const client = await getDiscordClient();

        const ops: Promise<unknown>[] = [
          sendDiscordMessage(id, `*Status set to ${args.status}*`, {
            description: `The thread status has been updated to ${args.status}.`,
            title: "Thread Status Updated"
          })
        ];

        if (args.status === Status.RESOLVED) {
          ops.push(client.rest.channels.update(id, { locked: true }));
        } else if (args.status === Status.CLOSED) {
          ops.push(client.rest.channels.update(id, { archived: true }));
        } else {
          ops.push(client.rest.channels.update(id, { locked: false }));
        }

        await Promise.all(ops);

        const updated = await prisma.thread.update({
          data: { status: args.status },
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
