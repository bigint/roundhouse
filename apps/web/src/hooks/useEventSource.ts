import { useEffect, useRef, useState } from "react";

export type EventHandlers = Record<string, (payload: any) => void>;

export const useEventSource = (
  endpoint: string | null,
  handlers: EventHandlers
) => {
  const [connected, setConnected] = useState(false);
  const handlersRef = useRef<EventHandlers>(handlers);

  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  useEffect(() => {
    if (!endpoint) {
      setConnected(false);
      return;
    }

    const es = new EventSource(endpoint, { withCredentials: true });
    es.onopen = () => setConnected(true);
    es.onerror = () => setConnected(false);
    es.onmessage = (evt) => {
      try {
        const data = JSON.parse(evt.data);
        const type = data?.type as string | undefined;
        if (type) {
          handlersRef.current[type]?.(data);
        }
      } catch {}
    };

    return () => {
      es.close();
      setConnected(false);
    };
  }, [endpoint]);

  return connected;
};
