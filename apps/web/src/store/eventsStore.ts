import { create } from "zustand";

type EventsState = {
  globalConnected: boolean;
  setGlobalConnected: (value: boolean) => void;
};

export const useEventsStore = create<EventsState>((set) => ({
  globalConnected: false,
  setGlobalConnected: (value) => set({ globalConnected: value })
}));
