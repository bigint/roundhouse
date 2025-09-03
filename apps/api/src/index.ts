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
import rateLimit from "./middlewares/rateLimit";
import authRouter from "./routes/auth";
import ping from "./routes/ping";
import sseRouter from "./routes/sse";
import threadsRouter from "./routes/threads";
import { getSessionUserFromRequest } from "./services/auth";
import { Status } from "./utils/constants";

const app = new Hono();

app.use(cors);
app.use(infoLogger);
app.use(rateLimit);

// GraphQL endpoint
const yoga = createYoga<{ user: Author | null }>({
  context: async ({ request }) => ({
    user: await getSessionUserFromRequest(request)
  }),
  graphiql: process.env.NODE_ENV !== "production",
  schema
});

app.all("/graphql", async (c) => yoga.fetch(c.req.raw));

app.get("/ping", ping);
app.route("/threads", threadsRouter);
app.route("/sse", sseRouter);
app.route("/auth", authRouter);

app.notFound((ctx) =>
  ctx.json({ error: "Not Found", status: Status.Error }, 404)
);

const server = serve({ fetch: app.fetch, port: env.PORT }, (info) => {
  console.info(`Server running on port ${info.port}`);
});

// Attach GraphQL WebSocket server (graphql-ws) at the same /graphql path
const wsServer = new WebSocketServer({
  path: "/graphql",
  server: server as any
});
useServer(
  {
    context: async (ctx: any) => {
      const cookieHeader = Array.isArray(ctx.extra.request.headers?.cookie)
        ? ctx.extra.request.headers.cookie.join("; ")
        : ctx.extra.request.headers?.cookie || "";
      const req = new Request("http://ws-context.local", {
        headers: cookieHeader ? { cookie: cookieHeader } : undefined
      });
      const user = await getSessionUserFromRequest(req);
      return { user } as { user: Author | null };
    },
    schema
  },
  wsServer
);
