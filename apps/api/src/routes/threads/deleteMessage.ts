import type { Context } from "hono";
import { getDiscordClient } from "@/services/discordClient";

const deleteMessage = async (ctx: Context) => {
  const { id: threadId, messageId } = ctx.req.param();

  try {
    const client = await getDiscordClient();
    await client.rest.channels.deleteMessage(threadId, messageId);
    return ctx.json({ success: true }, 200);
  } catch {
    return ctx.json({ error: "Failed to delete message" }, 502);
  }
};

export default deleteMessage;
