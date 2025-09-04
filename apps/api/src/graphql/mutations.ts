import { isAllowedParentId } from "@roundhouse/data/utils";
import { getDiscordClient } from "@/services/discordClient";
import { builder } from "./builder";
import { MessageRef } from "./types";
import { ensureAuth, mapMessageFromApi } from "./utils";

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
      return true;
    },
    type: "Boolean"
  }),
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
      const channel = await client.rest.channels.get(id);
      const parentId: string | null =
        "parent_id" in channel && channel.parent_id != null
          ? String(channel.parent_id)
          : null;
      if (!isAllowedParentId(parentId)) {
        throw new Error("Thread not in allowed parent");
      }
      const apiMsg = await client.rest.channels.createMessage(id, { content });
      return mapMessageFromApi(apiMsg);
    },
    type: MessageRef
  })
}));
