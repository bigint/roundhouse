import SchemaBuilder from "@pothos/core";
import SmartSubscriptionsPlugin from "@pothos/plugin-smart-subscriptions";
import { DiscordEvent } from "@roundhouse/data/constants";
import type { Author } from "@roundhouse/data/discord";
import type { AppEvent } from "@roundhouse/data/events";
import getRealtimeEventBus from "@/services/realtimeEvents";

type Ctx = { user: Author | null };

const ctxHandlers = new WeakMap<
  object,
  Map<string, Set<(evt: AppEvent) => void>>
>();

const shouldNotify = (name: string, evt: AppEvent): boolean => {
  if (name === "threads") {
    switch (evt.type) {
      case DiscordEvent.ThreadCreate:
      case DiscordEvent.ThreadDelete:
      case DiscordEvent.MessageCreate:
      case DiscordEvent.MessageDelete:
        return true;
      default:
        return false;
    }
  }
  if (name.startsWith("messages:")) {
    const threadId = name.slice("messages:".length);
    switch (evt.type) {
      case DiscordEvent.MessageCreate:
        return (evt as any).message?.threadId === threadId;
      case DiscordEvent.MessageDelete:
        return (evt as any).threadId === threadId;
      default:
        return false;
    }
  }
  return false;
};

export const builder = new SchemaBuilder<{
  Context: Ctx;
}>({
  plugins: [SmartSubscriptionsPlugin],
  smartSubscriptions: {
    debounceDelay: 10,
    subscribe: async (name, context, cb) => {
      const bus = await getRealtimeEventBus();
      const handler = (evt: AppEvent) => {
        if (shouldNotify(name, evt)) cb(null, evt);
      };
      bus.on("event", handler);
      let byName = ctxHandlers.get(context);
      if (!byName) {
        byName = new Map();
        ctxHandlers.set(context, byName);
      }
      let set = byName.get(name);
      if (!set) {
        set = new Set();
        byName.set(name, set);
      }
      set.add(handler);
    },
    unsubscribe: async (name, context) => {
      const byName = ctxHandlers.get(context);
      if (!byName) return;
      const set = byName.get(name);
      if (!set) return;
      const bus = await getRealtimeEventBus();
      for (const handler of set) {
        bus.off("event", handler);
      }
      byName.delete(name);
      if (byName.size === 0) ctxHandlers.delete(context);
    }
  }
});

builder.queryType({});
builder.mutationType({});
builder.subscriptionType({});
