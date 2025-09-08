import { describe, expect, it } from "vitest";
import { snowflakeSchema } from "./constants";

describe("constants", () => {
  it("validates snowflake ids", () => {
    expect(() => snowflakeSchema.parse("12345678901234567")).not.toThrow();
    expect(() => snowflakeSchema.parse("invalid")).toThrow();
  });
});
