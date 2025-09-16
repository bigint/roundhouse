import { DISCORD_PARENT_CHANNEL_ID } from "./constants";

/**
 * Checks whether a thread belongs to the configured Discord parent channel.
 *
 * @param parentId - The Discord parent channel ID associated with the thread.
 * @returns `true` when the parent ID is permitted for ingestion.
 */
export const isAllowedParentId = (parentId?: string | null) =>
  !DISCORD_PARENT_CHANNEL_ID || parentId === DISCORD_PARENT_CHANNEL_ID;
