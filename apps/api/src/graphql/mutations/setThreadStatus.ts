import { Status } from "@roundhouse/data/discord";
import { prisma } from "@roundhouse/db";
import { getDiscordClient } from "@/services/discordClient";
import { snowflakeSchema } from "@/utils/constants";
import ensureAuth from "@/utils/ensureAuth";
import sendDiscordMessage from "@/utils/sendDiscordMessage";
import { builder } from "../builder";
import { StatusEnum } from "../types";

builder.mutationFields((t) => ({
  setThreadStatus: t.field({
    args: {
      status: t.arg({ required: true, type: StatusEnum }),
      threadId: t.arg.id({ required: true, validate: snowflakeSchema })
    },
    resolve: async (_root, args, ctx) => {
      ensureAuth(ctx);
      try {
        const id = String(args.threadId);
        const client = await getDiscordClient();

        const ops: Promise<unknown>[] = [
          prisma.thread.update({
            data: { status: args.status },
            where: { id }
          }),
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

        return true;
      } catch {
        return false;
      }
    },
    type: "Boolean"
  })
}));
