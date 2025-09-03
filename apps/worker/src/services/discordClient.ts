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
      GatewayIntentBits.MessageContent,
      GatewayIntentBits.GuildMessageTyping
    ],
    partials: [
      Partials.Channel,
      Partials.Message,
      Partials.GuildMember,
      Partials.User
    ]
  });

  discordClient.once("clientReady", () => {
    try {
      console.info(
        `[WORKER] Discord client ready as ${discordClient.user?.tag}`
      );
    } catch {
      console.info("[WORKER] Discord client ready");
    }
  });

  await discordClient.login(env.DISCORD_TOKEN);
  return discordClient;
};

export const getDiscordClient = async (): Promise<Client> => {
  if (cachedDiscordClient) return cachedDiscordClient;
  if (!clientInitPromise) {
    clientInitPromise = createDiscordClient().then((createdClient) => {
      cachedDiscordClient = createdClient;
      return createdClient;
    });
  }

  return clientInitPromise;
};
