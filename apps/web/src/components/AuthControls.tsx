import type { FC } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";

export const AuthControls: FC = () => {
  const { user, logout, loading } = useAuth();

  if (loading || !user) return null;

  return (
    <div className="flex items-center gap-3">
      <Avatar author={user} />
      <span className="text-sm">{user.username}</span>
      <Button onClick={logout} size="sm">
        Logout
      </Button>
    </div>
  );
};
