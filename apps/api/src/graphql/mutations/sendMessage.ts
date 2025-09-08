import z from "zod";
import { getDiscordClient } from "@/services/discordClient";
import { snowflakeSchema } from "@/utils/constants";
import { builder } from "../builder";
import { ensureAuth } from "../utils";

builder.mutationFields((t) => ({
  sendMessage: t.field({
    args: {
      content: t.arg.string({
        required: true,
        validate: z.string().min(1).max(1000)
      }),
      threadId: t.arg.id({ required: true, validate: snowflakeSchema })
    },
    resolve: async (_root, args, ctx) => {
      ensureAuth(ctx);
      const id = String(args.threadId);
      const content = args.content;
      const client = await getDiscordClient();
      await client.rest.channels.createMessage(id, { content });

      return true;
    },
    type: "Boolean"
  })
}));
