import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import z from "zod";
import authMiddleware from "@/middlewares/auth";
import { snowflakeSchema } from "@/utils/constants";
import summarize from "./summarize";

const app = new Hono();

app.post(
  "/:id/summarize",
  authMiddleware,
  zValidator("param", z.object({ id: snowflakeSchema })),
  summarize
);

export default app;
