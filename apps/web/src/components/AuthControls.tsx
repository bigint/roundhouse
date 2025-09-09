import type { FC } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";

export const AuthControls: FC = () => {
  const { user, logout, loading } = useAuth();

  if (loading || !user) return null;

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <Avatar author={user} />
      <span className="hidden truncate text-sm sm:inline">{user.username}</span>
      <Button
        className="h-7 px-2 text-xs sm:h-8 sm:px-3 sm:text-sm"
        onClick={logout}
        size="sm"
      >
        Logout
      </Button>
    </div>
  );
};
