import { REST } from "@discordjs/rest";
import { env } from "@/env";

let cached: { rest: ReturnType<typeof createRestWrapper>["rest"] } | null =
  null;

const createRestWrapper = () => {
  const rest = new REST({ version: "10" }).setToken(env.DISCORD_TOKEN);
  return {
    rest: {
      channels: {
        createMessage: async (id: string, body: { content: string }) =>
          rest.post(`/channels/${id}/messages` as any, { body }),
        deleteMessage: async (channelId: string, messageId: string) =>
          rest.delete(`/channels/${channelId}/messages/${messageId}` as any),
        get: async (id: string) => rest.get(`/channels/${id}` as any)
      }
    }
  } as const;
};

export const getDiscordClient = async () => {
  if (cached) return cached;
  cached = createRestWrapper();
  return cached;
};
