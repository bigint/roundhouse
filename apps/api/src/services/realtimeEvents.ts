import { EventEmitter } from "node:events";
import { getRedisSubscriber, redisChannel } from "@roundhouse/redis";

let redisInitialized = false;
const redisBus = new EventEmitter();
redisBus.setMaxListeners(0);

const initRedisListener = async () => {
  if (redisInitialized) return;
  const sub = getRedisSubscriber();

  if (!sub) {
    console.warn("[API] Redis not configured; SSE will emit no events");
    return;
  }

  try {
    await sub.subscribe(redisChannel);
    sub.on("message", (_channel, message) => {
      try {
        redisBus.emit("event", JSON.parse(message));
      } catch (e) {
        console.warn("[API] Failed to parse Redis message", e as any);
      }
    });
    redisInitialized = true;
    console.info(`[API] Subscribed to Redis channel: ${redisChannel}`);
  } catch (e) {
    console.warn(
      "[API] Redis subscribe failed; falling back to local bus",
      e as any
    );
  }
};

const getRealtimeEventBus = async (): Promise<EventEmitter> => {
  initRedisListener();
  return redisBus;
};

export default getRealtimeEventBus;
