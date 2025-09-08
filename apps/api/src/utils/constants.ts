import { z } from "zod";

export const snowflakeSchema = z
  .string()
  .regex(/^\d{17,19}$/, "Invalid Discord Snowflake");
