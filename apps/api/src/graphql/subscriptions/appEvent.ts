import type { AppEvent } from "@roundhouse/data/events";
import getRealtimeEventBus from "@/services/realtimeEvents";
import { builder } from "../builder";
import { AppEventUnion } from "../events";
import { createAsyncIterator, ensureAuth } from "../utils";

builder.subscriptionFields((t) => ({
  appEvent: t.field({
    resolve: (payload: AppEvent) => payload,
    subscribe: async (_root, _args, ctx) => {
      ensureAuth(ctx);
      const bus = await getRealtimeEventBus();

      return createAsyncIterator<AppEvent>(
        (handler) => bus.on("event", handler),
        (handler) => bus.off("event", handler)
      );
    },
    type: AppEventUnion
  })
}));
