import { getDiscordClient } from "@/services/discordClient";
import { builder } from "../builder";
import { SuccessRef } from "../types";
import { ensureAuth } from "../utils";

builder.mutationFields((t) => ({
  deleteMessage: t.field({
    args: {
      messageId: t.arg.id({ required: true }),
      threadId: t.arg.id({ required: true })
    },
    resolve: async (_root, args, ctx) => {
      ensureAuth(ctx);
      const client = await getDiscordClient();
      await client.rest.channels.deleteMessage(
        String(args.threadId),
        String(args.messageId)
      );

      return { success: true } as const;
    },
    type: SuccessRef
  })
}));
