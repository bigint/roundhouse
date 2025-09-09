import type { FC } from "react";
import { AuthControls } from "@/components/AuthControls";

export const AppHeader: FC = () => {
  return (
    <header className="border-gray-200 border-b bg-white px-4 py-2 sm:px-6 sm:py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <img
            alt="Roundhouse"
            className="h-7 w-7 sm:h-8 sm:w-8"
            src="/roundhouse-logo.svg"
          />
          <span className="hidden truncate font-extrabold text-base tracking-tight sm:inline sm:text-xl">
            Roundhouse
          </span>
        </div>
        <AuthControls />
      </div>
    </header>
  );
};
