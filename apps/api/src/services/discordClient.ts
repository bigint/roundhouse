import { REST } from "@discordjs/rest";
import {
  type APIChannel,
  type APIMessage,
  type RESTPostAPIChannelMessageJSONBody,
  Routes
} from "discord-api-types/v10";
import { env } from "@/env";

let cachedDiscordClient: {
  rest: ReturnType<typeof createRestWrapper>["rest"];
} | null = null;

const createRestWrapper = () => {
  const rest = new REST({ version: "10" }).setToken(env.DISCORD_TOKEN);
  return {
    rest: {
      channels: {
        createMessage: async (
          id: string,
          body: RESTPostAPIChannelMessageJSONBody
        ): Promise<APIMessage> =>
          (await rest.post(Routes.channelMessages(id), { body })) as APIMessage,
        deleteMessage: async (
          channelId: string,
          messageId: string
        ): Promise<unknown> =>
          rest.delete(Routes.channelMessage(channelId, messageId)),
        get: async (id: string): Promise<APIChannel> =>
          (await rest.get(Routes.channel(id))) as APIChannel,
        update: async (
          id: string,
          body: Record<string, unknown>
        ): Promise<APIChannel> =>
          (await rest.patch(Routes.channel(id), { body })) as APIChannel
      }
    }
  } as const;
};

export const getDiscordClient = async () => {
  if (cachedDiscordClient) {
    return cachedDiscordClient;
  }

  cachedDiscordClient = createRestWrapper();
  return cachedDiscordClient;
};
