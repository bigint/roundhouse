import { create } from "zustand";

type ThreadUIState = {
  activeThreadId: string | null;
  draft: string;
  setActiveThreadId: (id: string | null) => void;
  setDraft: (value: string) => void;
  closeModal: () => void;
};

export const useThreadUIStore = create<ThreadUIState>((set) => ({
  activeThreadId: null,
  closeModal: () => set({ activeThreadId: null, draft: "" }),
  draft: "",
  setActiveThreadId: (id) => set({ activeThreadId: id }),
  setDraft: (value) => set({ draft: value })
}));
