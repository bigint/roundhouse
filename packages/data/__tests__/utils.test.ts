import assert from "node:assert/strict";
import test from "node:test";

const constantsModuleUrl = new URL("../constants.ts", import.meta.url).href;
const utilsModuleUrl = new URL("../utils.ts", import.meta.url).href;

const { DISCORD_PARENT_CHANNEL_ID } = await import(constantsModuleUrl);
const { createIsAllowedParentId, isAllowedParentId } = await import(
  utilsModuleUrl
);

test("allows threads created under the configured parent channel", () => {
  assert.equal(isAllowedParentId(DISCORD_PARENT_CHANNEL_ID), true);
});

test("rejects threads that do not match the configured parent channel", () => {
  assert.equal(isAllowedParentId("some-other-channel"), false);
  assert.equal(isAllowedParentId(""), false);
});

test("rejects nullish parent identifiers", () => {
  assert.equal(isAllowedParentId(null), false);
  assert.equal(isAllowedParentId(undefined), false);
});

test("allows any parent when no channel is configured", () => {
  const allowAnyParent = createIsAllowedParentId("");

  assert.equal(allowAnyParent("any-parent"), true);
  assert.equal(allowAnyParent(undefined), true);
});
