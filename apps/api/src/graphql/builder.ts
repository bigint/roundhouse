import SchemaBuilder from "@pothos/core";
import SmartSubscriptionsPlugin from "@pothos/plugin-smart-subscriptions";
import { DiscordEvent } from "@roundhouse/data/constants";
import type { Author } from "@roundhouse/data/discord";
import type { AppEvent } from "@roundhouse/data/events";
import getRealtimeEventBus from "@/services/realtimeEvents";

type Ctx = { user: Author | null };
const ctxHandlers = new WeakMap();

const shouldNotify = (name: string, evt: AppEvent): boolean => {
  const threadEvents = [
    DiscordEvent.ThreadCreate,
    DiscordEvent.ThreadDelete,
    DiscordEvent.MessageCreate,
    DiscordEvent.MessageDelete
  ];

  if (name === "threads") {
    return threadEvents.includes(evt.type);
  }

  if (name.startsWith("messages:")) {
    const threadId = name.slice(9);
    return (
      (evt.type === DiscordEvent.MessageCreate &&
        evt.message?.threadId === threadId) ||
      (evt.type === DiscordEvent.MessageDelete && evt.threadId === threadId)
    );
  }

  return false;
};

export const builder = new SchemaBuilder<{ Context: Ctx }>({
  plugins: [SmartSubscriptionsPlugin],
  smartSubscriptions: {
    debounceDelay: 10,
    subscribe: async (name, context, cb) => {
      const bus = await getRealtimeEventBus();
      const handler = (evt: AppEvent) =>
        shouldNotify(name, evt) && cb(null, evt);

      bus.on("event", handler);

      const handlers = ctxHandlers.get(context);
      const nameHandlers = handlers.get(name);
      nameHandlers.add(handler);

      handlers.set(name, nameHandlers);
      ctxHandlers.set(context, handlers);
    },
    unsubscribe: async (name, context) => {
      const bus = await getRealtimeEventBus();
      const handlers = ctxHandlers.get(context)?.get(name);

      for (const handler of handlers ?? []) {
        bus.off("event", handler);
      }

      handlers?.clear();

      const contextHandlers = ctxHandlers.get(context);
      if (contextHandlers?.size === 0) ctxHandlers.delete(context);
    }
  }
});

builder.queryType({});
builder.mutationType({});
builder.subscriptionType({});
