import { useApolloClient, useQuery } from "@apollo/client/react";
import { useEffect } from "react";
import { toast } from "sonner";
import { API_URL } from "@/config";
import { MeDocument } from "@/graphql/generated/graphql";
import { useAuthStore } from "@/store/authStore";

export const useAuth = () => {
  const client = useApolloClient();
  const userFromStore = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const meQuery = useQuery(MeDocument, { fetchPolicy: "cache-first" });

  useEffect(() => {
    if (meQuery.data) setUser(meQuery.data.me ?? null);
  }, [meQuery.data, setUser]);

  useEffect(() => {
    if (meQuery.error) setUser(null);
  }, [meQuery.error, setUser]);

  const user = meQuery.data?.me ?? userFromStore ?? null;
  const loginUrl = `${API_URL}/auth/discord?redirect=${encodeURIComponent(
    window.location.origin
  )}`;

  const logout = async () => {
    try {
      await fetch(`${API_URL}/auth/logout`, {
        credentials: "include",
        method: "POST"
      });
    } catch {}

    setUser(null);
    try {
      await client.resetStore();
    } catch {}

    try {
      await client.refetchQueries({ include: [MeDocument] });
    } catch {}
    toast.success("Logged out");
  };

  return { ...meQuery, loginUrl, logout, user } as const;
};
