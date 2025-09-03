import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import z from "zod";
import authMiddleware from "@/middlewares/auth";
import { snowflakeSchema } from "@/utils/constants";
import deleteMessage from "./deleteMessage";
import getMessages from "./getMessages";
import getThreads from "./getThreads";
import sendMessage from "./sendMessage";
import summarize from "./summarize";

const app = new Hono();

app.get(
  "/",
  authMiddleware,
  zValidator("query", z.object({ cursor: snowflakeSchema.optional() })),
  getThreads
);

app.get(
  "/:id/messages",
  authMiddleware,
  zValidator("param", z.object({ id: snowflakeSchema })),
  getMessages
);

app.post(
  "/:id/messages",
  authMiddleware,
  zValidator("param", z.object({ id: snowflakeSchema })),
  zValidator(
    "json",
    z.object({ content: z.string().min(1, "Message content cannot be empty") })
  ),
  sendMessage
);

app.post(
  "/:id/summarize",
  authMiddleware,
  zValidator("param", z.object({ id: snowflakeSchema })),
  summarize
);

app.delete(
  "/:id/messages/:messageId",
  authMiddleware,
  zValidator(
    "param",
    z.object({ id: snowflakeSchema, messageId: snowflakeSchema })
  ),
  deleteMessage
);

export default app;
