import { createTrackedSelector } from "react-tracked";
import { create } from "zustand";

const THREAD_PARAM = "thread";

const getThreadIdFromUrl = (): string | null => {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const url = new URL(window.location.href);
    const id = url.searchParams.get(THREAD_PARAM);
    return id && id.length > 0 ? id : null;
  } catch {
    return null;
  }
};

const setThreadIdInUrl = (
  id: string | null,
  mode: "push" | "replace" = "push"
) => {
  if (typeof window === "undefined") {
    return;
  }
  try {
    const url = new URL(window.location.href);
    if (id && id.length > 0) {
      url.searchParams.set(THREAD_PARAM, id);
    } else {
      url.searchParams.delete(THREAD_PARAM);
    }
    if (mode === "replace") {
      window.history.replaceState({}, "", url);
    } else {
      window.history.pushState({}, "", url);
    }
  } catch {}
};

type ThreadUIState = {
  activeThreadId: string | null;
  draft: string;
  setActiveThreadId: (id: string | null) => void;
  setDraft: (value: string) => void;
  closeModal: () => void;
};

const store = create<ThreadUIState>((set, get) => {
  const initial = getThreadIdFromUrl();

  if (initial) {
    setThreadIdInUrl(initial, "replace");
  }

  return {
    activeThreadId: initial,
    closeModal: () => {
      set({ activeThreadId: null, draft: "" });
      setThreadIdInUrl(null);
    },
    draft: "",
    setActiveThreadId: (id) => {
      const next = id && id.length > 0 ? id : null;
      const prev = get().activeThreadId ?? null;
      if (prev === next) {
        return;
      }
      set({ activeThreadId: next });
      setThreadIdInUrl(next);
    },
    setDraft: (value) => set({ draft: value })
  };
});

export const useThreadUIStore = createTrackedSelector(store);

if (typeof window !== "undefined") {
  const w = window as unknown as { __roundhouseThreadUrlSyncSetup?: boolean };
  if (!w.__roundhouseThreadUrlSyncSetup) {
    w.__roundhouseThreadUrlSyncSetup = true;
    window.addEventListener("popstate", () => {
      const id = getThreadIdFromUrl();
      store.setState({ activeThreadId: id });
    });
  }
}
