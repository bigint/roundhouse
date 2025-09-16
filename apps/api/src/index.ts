import type { Server as HttpServer } from "node:http";
import { serve } from "@hono/node-server";
import type { Author } from "@roundhouse/data/discord";
import { useServer } from "graphql-ws/use/ws";
import { createYoga } from "graphql-yoga";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { WebSocketServer } from "ws";
import { env } from "@/env";
import createErrorResponse from "@/utils/createErrorResponse";
import { schema } from "./graphql/schema";
import authRouter from "./routes/auth";
import ping from "./routes/ping";
import { getSessionUserFromRequest } from "./services/auth";

const app = new Hono();

const allowedOrigins = Array.from(
  new Set(["http://localhost:4783", env.WEB_ORIGIN])
);

app.use(
  cors({
    allowHeaders: ["Content-Type"],
    allowMethods: ["GET", "POST", "DELETE", "OPTIONS"],
    credentials: true,
    origin: allowedOrigins
  })
);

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
  ctx.json(createErrorResponse("Not Found", { code: "NOT_FOUND" }), 404)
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
    context: async (ctx) => {
      return {
        user: await getSessionUserFromRequest(
          Array.isArray(ctx.extra.request.headers?.cookie)
            ? ctx.extra.request.headers.cookie.join("; ")
            : ctx.extra.request.headers?.cookie || ""
        )
      };
    },
    schema
  },
  wsServer
);
