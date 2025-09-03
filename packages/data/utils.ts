import { DISCORD_PARENT_CHANNEL_ID } from "./constants";

export const isAllowedParentId = (parentId?: string | null) =>
  !DISCORD_PARENT_CHANNEL_ID || parentId === DISCORD_PARENT_CHANNEL_ID;
