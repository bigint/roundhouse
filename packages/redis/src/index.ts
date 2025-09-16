import Redis from "ioredis";

const clients = new Map<"pub" | "sub", Redis>();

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

export const getRedisSubscriber = (): Redis | null => createRedisClient("sub");

export const publish = async (message: unknown): Promise<void> => {
  const client = getRedis();
  if (!client) {
    return;
  }
  try {
    await client.publish(redisChannel, JSON.stringify(message));
  } catch (error) {
    console.warn("[Redis] Failed to publish message", error);
  }
};
