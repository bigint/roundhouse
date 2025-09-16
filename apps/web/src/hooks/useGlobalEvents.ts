import { useSubscription } from "@apollo/client/react";
import { useEffect, useRef } from "react";
import { AppEventDocument } from "@/graphql/generated/graphql";
import { useEventsStore } from "@/store/events";
import { handleMessageCreate } from "./globalEvents/handlers/handleMessageCreate";
import { handleMessageDelete } from "./globalEvents/handlers/handleMessageDelete";
import { handleMessageUpdate } from "./globalEvents/handlers/handleMessageUpdate";
import { handleThreadCreate } from "./globalEvents/handlers/handleThreadCreate";
import { handleThreadDelete } from "./globalEvents/handlers/handleThreadDelete";
import { handleThreadUpdate } from "./globalEvents/handlers/handleThreadUpdate";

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
          throw new Error(
            `Unhandled global event type received: ${event.__typename}`
          );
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
