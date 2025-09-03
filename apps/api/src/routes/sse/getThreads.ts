import type { AppEvent } from "@roundhouse/data/events";
import type { Context } from "hono";
import { streamSSE } from "hono/streaming";
import getRealtimeEventBus from "@/services/realtimeEvents";

const getThreads = (ctx: Context) => {
  return streamSSE(ctx, async (stream) => {
    stream.writeSSE({ data: JSON.stringify({ type: "ready" }) });

    const keepalive = setInterval(
      () => stream.write(": keepalive\n\n"),
      15_000
    );

    let aborted = false;
    const onAbort = () => {
      aborted = true;
      clearInterval(keepalive);
      bus?.off("event", onEvent);
    };
    stream.onAbort(onAbort);

    const bus = await getRealtimeEventBus();
    if (aborted) return;

    const onEvent = (evt: AppEvent) => {
      stream.writeSSE({ data: JSON.stringify(evt) });
    };

    bus.on("event", onEvent);

    // Hold the connection open
    await new Promise<void>(() => {});
  });
};

export default getThreads;
