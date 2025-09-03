import type { AuthMeResponse } from "@roundhouse/data/discord";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { API_URL } from "@/config";
import { useAuthStore } from "@/store/authStore";
import { hono } from "@/utils/fetcher";

export const useAuth = () => {
  const qc = useQueryClient();
  const userFromStore = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const meQuery = useQuery<AuthMeResponse>({
    queryFn: () => hono.auth.me(),
    queryKey: ["auth", "me"],
    staleTime: 60_000
  });

  useEffect(() => {
    if (meQuery.isSuccess) setUser(meQuery.data?.user ?? null);
  }, [meQuery.isSuccess, meQuery.data, setUser]);

  useEffect(() => {
    if (meQuery.isError) setUser(null);
  }, [meQuery.isError, setUser]);

  const user = meQuery.data?.user ?? userFromStore ?? null;
  const loginUrl = `${API_URL}/auth/discord?redirect=${encodeURIComponent(
    window.location.origin
  )}`;

  const logout = async () => {
    setUser(null);
    qc.setQueryData<AuthMeResponse>(["auth", "me"], { user: null });

    try {
      await qc.cancelQueries({ queryKey: ["auth", "me"] });
    } catch {}

    try {
      await hono.auth.logout();
    } catch {}

    try {
      qc.removeQueries({ queryKey: ["threads"] });
      qc.removeQueries({
        predicate: (q) =>
          Array.isArray(q.queryKey) && q.queryKey[0] === "threadMessages"
      });
    } catch {}

    try {
      const res = await qc.fetchQuery({
        queryFn: () => hono.auth.me(),
        queryKey: ["auth", "me"],
        staleTime: 0
      });
      if (res?.user) {
        window.location.reload();
      }
    } catch {}
  };

  return { ...meQuery, loginUrl, logout, user } as const;
};
