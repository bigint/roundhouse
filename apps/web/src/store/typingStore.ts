import type { Author } from "@roundhouse/data/discord";
import { create } from "zustand";

type TypingEntry = { user: Author; expiresAt: number };

type TypingState = {
  typing: Record<string, Record<string, TypingEntry>>;
  startTyping: (threadId: string, user: Author, ttlMs?: number) => void;
  stopTyping: (threadId: string, userId: string) => void;
};

const timers = new Map<string, ReturnType<typeof setTimeout>>();
const keyOf = (threadId: string, userId: string) => `${threadId}:${userId}`;

export const useTypingStore = create<TypingState>((set, get) => ({
  startTyping: (threadId, user, ttlMs = 5000) => {
    const now = Date.now();
    const expiresAt = now + Math.max(1000, ttlMs);
    set((state) => {
      const users = { ...(state.typing[threadId] ?? {}) };
      users[user.id] = { expiresAt, user };
      return { typing: { ...state.typing, [threadId]: users } };
    });

    const k = keyOf(threadId, user.id);
    const existing = timers.get(k);
    if (existing) clearTimeout(existing);
    timers.set(
      k,
      setTimeout(() => {
        const current = get().typing[threadId]?.[user.id];
        if (current && current.expiresAt <= Date.now()) {
          get().stopTyping(threadId, user.id);
        }
      }, ttlMs)
    );
  },
  stopTyping: (threadId, userId) => {
    const k = keyOf(threadId, userId);
    const existing = timers.get(k);
    if (existing) {
      clearTimeout(existing);
      timers.delete(k);
    }
    set((state) => {
      const users = { ...(state.typing[threadId] ?? {}) };
      delete users[userId];
      const typing = { ...state.typing } as TypingState["typing"];
      if (Object.keys(users).length === 0) delete typing[threadId];
      else typing[threadId] = users;
      return { typing };
    });
  },
  typing: {}
}));
