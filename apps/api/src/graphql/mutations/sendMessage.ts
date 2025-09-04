import { getDiscordClient } from "@/services/discordClient";
import { builder } from "../builder";
import { SuccessRef } from "../types";
import { ensureAuth } from "../utils";

builder.mutationFields((t) => ({
  sendMessage: t.field({
    args: {
      content: t.arg.string({ required: true }),
      threadId: t.arg.id({ required: true })
    },
    resolve: async (_root, args, ctx) => {
      ensureAuth(ctx);
      const id = String(args.threadId);
      const content = args.content;
      const client = await getDiscordClient();
      await client.rest.channels.createMessage(id, { content });

      return { success: true } as const;
    },
    type: SuccessRef
  })
}));
