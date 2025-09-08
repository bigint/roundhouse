import { getDiscordClient } from "@/services/discordClient";

const sendDiscordMessage = async (id: string, content: string) => {
  const client = await getDiscordClient();
  return await client.rest.channels.createMessage(id, { content });
};

export default sendDiscordMessage;
