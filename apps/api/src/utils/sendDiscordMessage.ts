import { EmbedBuilder } from "discord.js";
import { getDiscordClient } from "@/services/discordClient";

const sendDiscordMessage = async (
  id: string,
  content: string,
  embedOptions?: { title?: string; description?: string }
) => {
  const client = await getDiscordClient();

  const embeds = embedOptions
    ? [
        new EmbedBuilder()
          .setTitle(embedOptions.title ?? "")
          .setDescription(embedOptions.description ?? "")
          .toJSON()
      ]
    : undefined;

  return await client.rest.channels.createMessage(id, {
    content,
    embeds
  });
};

export default sendDiscordMessage;
