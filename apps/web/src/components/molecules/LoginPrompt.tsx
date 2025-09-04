import { Button } from "@/components/atoms/Button";
import { useAuth } from "@/hooks/useAuth";

export const LoginPrompt = () => {
  const { loginUrl } = useAuth();

  return (
    <section className="flex flex-1 items-start justify-center overflow-hidden px-6 pt-12 pb-8 sm:pt-16">
      <div className="w-full max-w-lg">
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <img
            alt="Discord"
            className="mx-auto mb-4 h-8 w-8 opacity-80"
            height={32}
            loading="lazy"
            src="https://devicons.railway.com/i/discord.svg"
            width={32}
          />
          <h1 className="mb-2 font-bold text-2xl">Sign in to continue</h1>
          <p className="mb-6 text-gray-600 text-sm">
            Use your Discord account to view and reply to threads.
          </p>
          <Button onClick={() => (window.location.href = loginUrl)} size="md">
            Sign in with Discord
          </Button>
        </div>
      </div>
    </section>
  );
};
