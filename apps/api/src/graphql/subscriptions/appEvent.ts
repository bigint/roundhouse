import type { AppEvent } from "@roundhouse/data/events";
import { PubSub } from "graphql-subscriptions";
import getRealtimeEventBus from "@/services/realtimeEvents";
import ensureAuth from "@/utils/ensureAuth";
import { builder } from "../builder";
import { AppEventUnion } from "../events";

const APP_EVENT_TOPIC = "APP_EVENT";
const pubsub = new PubSub();

let bridgeStarted = false;

const ensureBusBridge = () => {
  if (bridgeStarted) return;
  const bus = getRealtimeEventBus();
  bus.on("event", (evt: AppEvent) => {
    console.info("Publishing event to PubSub:", evt.type);
    pubsub.publish(APP_EVENT_TOPIC, evt);
  });
  bridgeStarted = true;
};

builder.subscriptionFields((t) => ({
  appEvent: t.field({
    resolve: (payload: AppEvent) => payload,
    subscribe: async (_root, _args, ctx) => {
      ensureAuth(ctx);
      ensureBusBridge();
      return pubsub.asyncIterableIterator<AppEvent>(APP_EVENT_TOPIC);
    },
    type: AppEventUnion
  })
}));
