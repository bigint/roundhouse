import type { Author } from "@roundhouse/data/discord";
import { create } from "zustand";
import { persist } from "zustand/middleware";

type AuthState = {
  user: Author | null;
  setUser: (user: Author | null) => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      setUser: (user) => set({ user }),
      user: null
    }),
    { name: "auth-store" }
  )
);
