/**
 * Discord channel ID that Roundhouse monitors for managed support threads.
 *
 * @returns The ID of the Discord parent channel configured for ingestion.
 */
export const DISCORD_PARENT_CHANNEL_ID = "1346728174234632223";

/**
 * Discord gateway events that are translated into Roundhouse domain events.
 */
export enum DiscordEvent {
  ThreadCreate = "threadCreate",
  ThreadDelete = "threadDelete",
  MessageCreate = "messageCreate",
  MessageUpdate = "messageUpdate",
  MessageDelete = "messageDelete"
}

/**
 * Internal Roundhouse-specific events emitted within the application.
 */
export enum RoundhouseEvent {
  ThreadUpdate = "roundhouseThreadUpdate"
}
