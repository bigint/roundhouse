import { cors as corsMiddleware } from "hono/cors";

const allowedOrigins = [
  "http://localhost:4783",
  "https://support.up.railway.app"
];

const cors = corsMiddleware({
  allowHeaders: ["Content-Type"],
  allowMethods: ["GET", "POST", "DELETE", "OPTIONS"],
  credentials: true,
  origin: allowedOrigins
});

export default cors;
