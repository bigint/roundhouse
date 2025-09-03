import type { DiscordLikeMessage } from "@roundhouse/data/discord";
import type { Message as DjsMessage } from "discord.js";

export const adaptDjsMessage = (
  message: DjsMessage,
  channelId?: string
): DiscordLikeMessage => ({
  author: {
    avatarURL: () => message.author.displayAvatarURL(),
    bot: message.author.bot,
    id: message.author.id,
    username: message.author.username
  },
  channelID: channelId ?? message.channelId,
  content: message.content,
  id: message.id,
  timestamp: message.editedTimestamp ?? message.createdTimestamp
});

export default adaptDjsMessage;
