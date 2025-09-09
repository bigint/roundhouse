import type { AppEvent } from "@roundhouse/data/events";
import getRealtimeEventBus from "@/services/realtimeEvents";
import createAsyncIterator from "@/utils/createAsyncIterator";
import ensureAuth from "@/utils/ensureAuth";
import { builder } from "../builder";
import { AppEventUnion } from "../events";

builder.subscriptionFields((t) => ({
  appEvent: t.field({
    resolve: (payload: AppEvent) => payload,
    subscribe: async (_root, _args, ctx) => {
      ensureAuth(ctx);
      const bus = getRealtimeEventBus();

      const asyncIterator = createAsyncIterator<AppEvent>(
        (handler) => bus.on("event", handler),
        (handler) => bus.off("event", handler)
      );

      (async () => {
        for await (const msg of asyncIterator) {
          console.log("Received:", msg.type);
        }
      })();

      return asyncIterator;
    },
    type: AppEventUnion
  })
}));
