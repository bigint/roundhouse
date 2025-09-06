import type { Server as HttpServer } from "node:http";
import { serve } from "@hono/node-server";
import type { Author } from "@roundhouse/data/discord";
import { useServer } from "graphql-ws/use/ws";
import { createYoga } from "graphql-yoga";
import { Hono } from "hono";
import { WebSocketServer } from "ws";
import { env } from "@/env";
import { schema } from "./graphql/schema";
import cors from "./middlewares/cors";
import infoLogger from "./middlewares/infoLogger";
import authRouter from "./routes/auth";
import ping from "./routes/ping";
import { getSessionUserFromRequest } from "./services/auth";
import { Status } from "./utils/constants";

const app = new Hono();

app.use(cors);
app.use(infoLogger);

const yoga = createYoga<{ user: Author | null }>({
  context: async ({ request }) => ({
    user: await getSessionUserFromRequest(request.headers.get("cookie") || "")
  }),
  schema
});

app.get("/ping", ping);
app.all("/graphql", async (c) => yoga.fetch(c.req.raw));
app.route("/auth", authRouter);

app.notFound((ctx) =>
  ctx.json({ error: "Not Found", status: Status.Error }, 404)
);

const server = serve({ fetch: app.fetch, port: env.PORT }, (info) => {
  console.info(`Server running on port ${info.port}`);
});

const wsServer = new WebSocketServer({
  path: "/graphql",
  server: server as HttpServer
});

useServer(
  {
    context: async (ctx) => ({
      user: await getSessionUserFromRequest(
        normalizeCookieHeader(ctx.extra.request.headers?.cookie)
      )
    }),
    schema
  },
  wsServer
);

function normalizeCookieHeader(value: string | string[] | undefined): string {
  if (!value) return "";
  return Array.isArray(value) ? value.join("; ") : value;
}
