import { getDiscordClient } from "@/services/discordClient";
import { snowflakeSchema } from "@/utils/constants";
import ensureAuth from "@/utils/ensureAuth";
import { builder } from "../builder";

builder.mutationFields((t) => ({
  deleteMessage: t.field({
    args: {
      messageId: t.arg.id({ required: true, validate: snowflakeSchema }),
      threadId: t.arg.id({ required: true, validate: snowflakeSchema })
    },
    resolve: async (_root, args, ctx) => {
      ensureAuth(ctx);
      const client = await getDiscordClient();
      await client.rest.channels.deleteMessage(
        String(args.threadId),
        String(args.messageId)
      );

      return true;
    },
    type: "Boolean"
  })
}));
