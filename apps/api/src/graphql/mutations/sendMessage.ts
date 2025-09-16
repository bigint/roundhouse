import z from "zod";
import { snowflakeSchema } from "@/utils/constants";
import ensureAuth from "@/utils/ensureAuth";
import sendDiscordMessage from "@/utils/sendDiscordMessage";
import { builder } from "../builder";

builder.mutationFields((t) => ({
  sendMessage: t.field({
    args: {
      content: t.arg.string({
        required: true,
        validate: z.string().min(1).max(10000)
      }),
      threadId: t.arg.id({ required: true, validate: snowflakeSchema })
    },
    resolve: async (_root, args, ctx) => {
      ensureAuth(ctx);
      try {
        const id = String(args.threadId);
        const content = args.content;
        await sendDiscordMessage(id, content);
        return true;
      } catch (error) {
        console.error(
          `[API] Failed to send message for thread ${String(args.threadId)}`,
          error
        );
        return false;
      }
    },
    type: "Boolean"
  })
}));
