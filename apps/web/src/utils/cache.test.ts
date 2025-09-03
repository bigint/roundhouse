import type { Message, Thread } from "@roundhouse/data/discord";
import { describe, expect, it } from "vitest";
import {
  appendMessageToThreadCache,
  maybeUpdateThreadPreviewFromMessage,
  removeMessageFromThreadCache,
  removeThreadFromCache,
  updateMessageInThreadCache,
  upsertThreadLatestMessage
} from "./cache";

const createClient = (initial: [any, any][] = []) => {
  const store = new Map<string, any>(
    initial.map(([k, v]) => [JSON.stringify(k), v])
  );
  return {
    removeQueries: ({ queryKey }: { queryKey: any }) => {
      store.delete(JSON.stringify(queryKey));
    },
    setQueryData: (key: any, updater: any) => {
      const k = JSON.stringify(key);
      const prev = store.get(k);
      const next = typeof updater === "function" ? updater(prev) : updater;
      store.set(k, next);
      return next;
    },
    store
  } as any;
};

const sampleMessage = (id: string, threadId = "t1"): Message => ({
  author: { id: "a", username: "u" },
  content: id,
  createdAt: "",
  id,
  isBot: false,
  threadId
});

describe("cache utils", () => {
  it("appends messages", () => {
    const qc = createClient();
    const msg = sampleMessage("m1");
    appendMessageToThreadCache(qc, "t1", msg);
    expect(qc.store.get(JSON.stringify(["threadMessages", "t1"]))).toEqual({
      messages: [msg]
    });
  });

  it("removes a message", () => {
    const msg1 = sampleMessage("m1");
    const msg2 = sampleMessage("m2");
    const qc = createClient([
      [["threadMessages", "t1"], { messages: [msg1, msg2] }]
    ]);
    removeMessageFromThreadCache(qc, "t1", "m1");
    expect(qc.store.get(JSON.stringify(["threadMessages", "t1"]))).toEqual({
      messages: [msg2]
    });
  });

  it("removes a thread and its messages", () => {
    const thread: Thread = { createdAt: "", id: "t1", title: "t1" } as any;
    const qc = createClient([
      [["threads"], { threads: [thread] }],
      [["threadMessages", "t1"], { messages: [] }]
    ]);
    removeThreadFromCache(qc, "t1");
    expect(qc.store.get(JSON.stringify(["threads"]))).toEqual({ threads: [] });
    expect(
      qc.store.get(JSON.stringify(["threadMessages", "t1"]))
    ).toBeUndefined();
  });

  it("updates message", () => {
    const msg1 = sampleMessage("m1");
    const qc = createClient([[["threadMessages", "t1"], { messages: [msg1] }]]);
    const updated = { ...msg1, content: "new" };
    updateMessageInThreadCache(qc, "t1", updated);
    expect(qc.store.get(JSON.stringify(["threadMessages", "t1"]))).toEqual({
      messages: [updated]
    });
  });

  it("maybe updates thread preview", () => {
    const msg1 = sampleMessage("m1");
    const thread: Thread = {
      createdAt: "",
      id: "t1",
      latestMessage: { ...msg1, content: "old" },
      title: "t"
    } as any;
    const qc = createClient([[["threads"], { threads: [thread] }]]);
    maybeUpdateThreadPreviewFromMessage(qc, msg1);
    const updated = qc.store.get(JSON.stringify(["threads"])).threads[0]
      .latestMessage;
    expect(updated?.content).toBe("m1");
  });

  it("upserts thread latest message", () => {
    const msg1 = sampleMessage("m1");
    const thread: Thread = { createdAt: "", id: "t1", title: "t" } as any;
    const qc = createClient([[["threads"], { threads: [thread] }]]);
    upsertThreadLatestMessage(qc, msg1);
    const updated = qc.store.get(JSON.stringify(["threads"])).threads[0]
      .latestMessage;
    expect(updated).toEqual(msg1);
  });
});
