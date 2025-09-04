import { z } from "zod";

export enum Status {
  Success = "success",
  Error = "error"
}

export const snowflakeSchema = z
  .string()
  .regex(/^\d{17,19}$/, "Invalid Discord Snowflake");
