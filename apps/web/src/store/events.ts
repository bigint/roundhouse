import { createTrackedSelector } from "react-tracked";
import { create } from "zustand";

type EventsState = {
  globalConnected: boolean;
  setGlobalConnected: (value: boolean) => void;
};

const store = create<EventsState>((set) => ({
  globalConnected: false,
  setGlobalConnected: (value) => set({ globalConnected: value })
}));

export const useEventsStore = createTrackedSelector(store);
