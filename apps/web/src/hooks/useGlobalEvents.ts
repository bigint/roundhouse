import { useSubscription } from "@apollo/client/react";
import { useEffect, useRef } from "react";
import { AppEventDocument } from "@/graphql/generated/graphql";
import { useEventsStore } from "@/store/events";
import { handleMessageCreate } from "./globalEvents/handlers/MessageCreateEvent";
import { handleMessageDelete } from "./globalEvents/handlers/MessageDeleteEvent";
import { handleMessageUpdate } from "./globalEvents/handlers/MessageUpdateEvent";
import { handleThreadCreate } from "./globalEvents/handlers/ThreadCreateEvent";
import { handleThreadDelete } from "./globalEvents/handlers/ThreadDeleteEvent";
import { handleThreadUpdate } from "./globalEvents/handlers/ThreadUpdateEvent";

export const useGlobalEvents = (enabled: boolean) => {
  const { setGlobalConnected } = useEventsStore();
  const lastConnectedRef = useRef<boolean | null>(null);

  const { error } = useSubscription(AppEventDocument, {
    onData: ({ data, client }) => {
      const event = data.data?.appEvent;
      if (!event) return;

      switch (event.__typename) {
        case "MessageCreateEvent":
          return handleMessageCreate(client, event);
        case "ThreadUpdateEvent":
          return handleThreadUpdate(client, event);
        case "MessageUpdateEvent":
          return handleMessageUpdate(client, event);
        case "MessageDeleteEvent":
          return handleMessageDelete(client, event);
        case "ThreadCreateEvent":
          return handleThreadCreate(client, event);
        case "ThreadDeleteEvent":
          return handleThreadDelete(client, event);
        default:
          return;
      }
    },
    skip: !enabled
  });

  useEffect(() => {
    const connected = !error;
    if (lastConnectedRef.current !== connected) {
      lastConnectedRef.current = connected;
      setGlobalConnected(connected);
    }
  }, [error, setGlobalConnected]);

  return !error;
};
