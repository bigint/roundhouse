import { beforeEach, describe, expect, it, vi } from "vitest";

type UtilsModule = typeof import("../utils");

const loadIsAllowedParentId = async () => {
  const module: UtilsModule = await import("../utils");
  return module.isAllowedParentId;
};

describe("isAllowedParentId", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("returns true when the parent ID matches the configured channel", async () => {
    const isAllowedParentId = await loadIsAllowedParentId();
    const { DISCORD_PARENT_CHANNEL_ID } = await import("../constants");

    expect(isAllowedParentId(DISCORD_PARENT_CHANNEL_ID)).toBe(true);
  });

  it("returns false when the parent ID differs from the configured channel", async () => {
    const isAllowedParentId = await loadIsAllowedParentId();

    expect(isAllowedParentId("different-channel")).toBe(false);
    expect(isAllowedParentId(undefined)).toBe(false);
    expect(isAllowedParentId(null)).toBe(false);
  });

  it("allows any parent ID when a channel is not configured", async () => {
    vi.doMock("../constants", () => ({
      DISCORD_PARENT_CHANNEL_ID: ""
    }));

    const isAllowedParentId = await loadIsAllowedParentId();

    expect(isAllowedParentId(null)).toBe(true);
    expect(isAllowedParentId("any-channel")).toBe(true);
  });

  it("allows any parent ID when the channel ID is undefined", async () => {
    vi.doMock("../constants", () => ({
      DISCORD_PARENT_CHANNEL_ID: undefined
    }));

    const isAllowedParentId = await loadIsAllowedParentId();

    expect(isAllowedParentId("another-channel")).toBe(true);
  });
});
