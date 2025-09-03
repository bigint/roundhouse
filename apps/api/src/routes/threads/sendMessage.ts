import type { Message as AppMessage } from "@roundhouse/data/discord";
import { isAllowedParentId } from "@roundhouse/data/utils";
import type { APIMessage, APIThreadChannel } from "discord-api-types/v10";
import type { Context } from "hono";
import { getDiscordClient } from "@/services/discordClient";

const sendMessage = async (ctx: Context) => {
  const { id } = ctx.req.param();
  const { content } = await ctx.req.json();

  try {
    const client = await getDiscordClient();
    const channel = (await client.rest.channels.get(id)) as APIThreadChannel;
    const parentId = channel.parent_id ?? null;

    if (!isAllowedParentId(parentId)) {
      return ctx.json({ error: "Thread not in allowed parent" }, 403);
    }

    const apiMsg = (await client.rest.channels.createMessage(id, {
      content
    })) as APIMessage;

    const message: AppMessage = {
      author: {
        avatarUrl: apiMsg.author.avatar
          ? `https://cdn.discordapp.com/avatars/${apiMsg.author.id}/${apiMsg.author.avatar}.png`
          : undefined,
        id: apiMsg.author.id,
        username: apiMsg.author.username
      },
      content: apiMsg.content,
      createdAt: new Date(apiMsg.timestamp).toISOString(),
      id: apiMsg.id,
      isBot: Boolean(apiMsg.author.bot),
      threadId: apiMsg.channel_id
    };

    return ctx.json({ message }, 201);
  } catch {
    return ctx.json({ error: "Failed to send message" }, 502);
  }
};

export default sendMessage;
