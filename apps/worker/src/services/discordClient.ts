import { Client, GatewayIntentBits, Partials } from "discord.js";
import { env } from "@/env";

let cachedDiscordClient: Client | null = null;
let clientInitPromise: Promise<Client> | null = null;

const createDiscordClient = async (): Promise<Client> => {
  const discordClient = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMembers,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent
    ],
    partials: [
      Partials.Channel,
      Partials.Message,
      Partials.GuildMember,
      Partials.User
    ]
  });

  discordClient.once("clientReady", () => {
    const tag = discordClient.user?.tag ?? "unknown";
    console.info(`[WORKER] Discord client ready as ${tag}`);
  });

  await discordClient.login(env.DISCORD_TOKEN);
  return discordClient;
};

export const getDiscordClient = async (): Promise<Client> => {
  if (cachedDiscordClient) {
    return cachedDiscordClient;
  }

  if (!clientInitPromise) {
    clientInitPromise = (async () => {
      try {
        const createdClient = await createDiscordClient();
        cachedDiscordClient = createdClient;
        return createdClient;
      } catch (error) {
        clientInitPromise = null;
        throw error;
      }
    })();
  }

  return clientInitPromise;
};
