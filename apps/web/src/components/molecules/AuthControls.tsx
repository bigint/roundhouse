import { Avatar } from "@/components/atoms/Avatar";
import { Button } from "@/components/atoms/Button";
import { useAuth } from "@/hooks/useAuth";

export const AuthControls = () => {
  const { user, logout, isLoading } = useAuth();

  if (isLoading) return null;

  if (!user) {
    return null;
  }

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2">
        <Avatar
          author={{
            avatarUrl: user.avatarUrl,
            id: user.id,
            username: user.username
          }}
        />
        <span className="text-sm">{user.username}</span>
      </div>
      <Button
        onClick={async () => {
          await logout();
        }}
        size="sm"
      >
        Logout
      </Button>
    </div>
  );
};
