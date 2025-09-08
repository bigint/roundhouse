import { prisma } from "@roundhouse/db";
import { snowflakeSchema } from "@/utils/constants";
import sendDiscordMessage from "@/utils/sendDiscordMessage";
import { builder } from "../builder";
import { StatusEnum } from "../types";
import { ensureAuth } from "../utils";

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
        await prisma.thread.update({
          data: { status: args.status },
          where: { id }
        });

        sendDiscordMessage(id, `*Status set to ${args.status}*`);

        return true;
      } catch {
        return false;
      }
    },
    type: "Boolean"
  })
}));
