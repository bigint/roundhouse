import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthorFieldsFragment } from "@/graphql/generated/graphql";

type AuthState = {
  user: AuthorFieldsFragment | null;
  setUser: (user: AuthorFieldsFragment | null) => void;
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
