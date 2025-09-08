import { prisma } from "@roundhouse/db";
import { snowflakeSchema } from "@/utils/constants";
import ensureAuth from "@/utils/ensureAuth";
import sendDiscordMessage from "@/utils/sendDiscordMessage";
import { builder } from "../builder";
import { TopicEnum } from "../types";

builder.mutationFields((t) => ({
  setThreadTopic: t.field({
    args: {
      threadId: t.arg.id({ required: true, validate: snowflakeSchema }),
      topic: t.arg({ required: true, type: TopicEnum })
    },
    resolve: async (_root, args, ctx) => {
      ensureAuth(ctx);
      try {
        const id = String(args.threadId);
        await Promise.all([
          prisma.thread.update({
            data: { topic: args.topic },
            where: { id }
          }),
          sendDiscordMessage(id, `*Topic set to ${args.topic}*`, {
            description: `The thread topic has been updated to ${args.topic}.`,
            title: "Thread Topic Updated"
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
