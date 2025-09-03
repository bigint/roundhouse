import RateLimit from "hono-rate-limit";

const rateLimit = RateLimit({
  limit: 60,
  message: "Too many requests",
  statusCode: 429,
  store: "local",
  windowMs: 60 * 1000
});

export default rateLimit;
