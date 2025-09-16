import type { APIEmbed } from "discord-api-types/v10";
import { getDiscordClient } from "@/services/discordClient";

const sendDiscordMessage = async (
  id: string,
  content: string,
  embedOptions?: { title?: string; description?: string }
) => {
  const client = await getDiscordClient();

  const embeds = embedOptions
    ? [
        {
          description: embedOptions.description,
          title: embedOptions.title
        } satisfies APIEmbed
      ]
    : undefined;

  return await client.rest.channels.createMessage(id, {
    content,
    embeds
  });
};

export default sendDiscordMessage;
