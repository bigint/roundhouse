import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { env } from "@/env";
import cors from "./middlewares/cors";
import infoLogger from "./middlewares/infoLogger";
import rateLimit from "./middlewares/rateLimit";
import authRouter from "./routes/auth";
import ping from "./routes/ping";
import sseRouter from "./routes/sse";
import threadsRouter from "./routes/threads";
import { Status } from "./utils/constants";

const app = new Hono();

app.use(cors);
app.use(infoLogger);
app.use(rateLimit);

app.get("/ping", ping);
app.route("/threads", threadsRouter);
app.route("/sse", sseRouter);
app.route("/auth", authRouter);

app.notFound((ctx) =>
  ctx.json({ error: "Not Found", status: Status.Error }, 404)
);

serve({ fetch: app.fetch, port: env.PORT }, (info) => {
  console.info(`Server running on port ${info.port}`);
});
