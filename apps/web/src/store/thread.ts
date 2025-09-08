import { createTrackedSelector } from "react-tracked";
import { create } from "zustand";

const THREAD_PARAM = "thread";

const getThreadIdFromUrl = (): string | null => {
  if (typeof window === "undefined") {
    return null;
  }
  const params = new URLSearchParams(window.location.search);
  const id = params.get(THREAD_PARAM);
  return id && id.length > 0 ? id : null;
};

const setThreadIdInUrl = (
  id: string | null,
  mode: "push" | "replace" = "push"
) => {
  if (typeof window === "undefined") {
    return;
  }
  const params = new URLSearchParams(window.location.search);
  if (id && id.length > 0) {
    params.set(THREAD_PARAM, id);
  } else {
    params.delete(THREAD_PARAM);
  }
  const search = params.toString();
  const nextUrl = search
    ? `${window.location.pathname}?${search}`
    : window.location.pathname;
  if (mode === "replace") {
    window.history.replaceState({}, "", nextUrl);
  } else {
    window.history.pushState({}, "", nextUrl);
  }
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
