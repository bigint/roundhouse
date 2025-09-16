import Redis from "ioredis";

const clients = new Map<"pub" | "sub", Redis>();

/**
 * Name of the Redis channel used for publishing Roundhouse application events.
 *
 * @returns The Redis channel identifier for event fan-out.
 */
export const redisChannel = "roundhouse:events";
const redisUrl = process.env.REDIS_URL ?? "";

const createRedisClient = (type: "pub" | "sub"): Redis | null => {
  if (!redisUrl) {
    return null;
  }
  const existing = clients.get(type);
  if (existing) {
    return existing;
  }
  const client = new Redis(redisUrl, { maxRetriesPerRequest: null });
  clients.set(type, client);
  return client;
};

const getRedis = (): Redis | null => createRedisClient("pub");

/**
 * Lazily creates or reuses a Redis client dedicated to subscription handling.
 *
 * @returns A Redis subscriber instance when a connection URL is configured; otherwise `null`.
 */
export const getRedisSubscriber = (): Redis | null => createRedisClient("sub");

/**
 * Publishes a payload to the shared Redis events channel for downstream consumers.
 *
 * @param message - Serializable payload to broadcast to subscribers.
 * @returns A promise that resolves once the message has been queued for delivery.
 */
export const publish = async (message: unknown): Promise<void> => {
  const client = getRedis();
  if (!client) {
    return;
  }
  await client.publish(redisChannel, JSON.stringify(message));
};
