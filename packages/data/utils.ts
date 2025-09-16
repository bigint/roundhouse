import { DISCORD_PARENT_CHANNEL_ID } from "./constants";

export const createIsAllowedParentId =
  (configuredParentId?: string | null) => (parentId?: string | null) =>
    !configuredParentId || parentId === configuredParentId;

export const isAllowedParentId = createIsAllowedParentId(
  DISCORD_PARENT_CHANNEL_ID
);
