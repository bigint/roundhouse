import type { FC } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";

export const LoginPrompt: FC = () => {
  const { loginUrl } = useAuth();

  return (
    <section className="flex flex-1 items-start justify-center px-6 pt-12 pb-8 sm:pt-16">
      <div className="max-w-lg">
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
          <Button onClick={() => (window.location.href = loginUrl)}>
            Sign in with Discord
          </Button>
          <p className="mt-4 text-gray-500 text-sm">
            Or,{" "}
            <Link className="underline" to="/form">
              submit a ticket without signing in
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
};
