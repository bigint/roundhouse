import type { FC } from "react";
import { AuthControls } from "@/components/AuthControls";

export const AppHeader: FC = () => {
  return (
    <header className="border-gray-200 border-b bg-white px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            alt="Roundhouse"
            className="h-8 w-8"
            src="/roundhouse-logo.svg"
          />
          <span className="font-extrabold text-xl tracking-tight">
            Roundhouse
          </span>
        </div>
        <AuthControls />
      </div>
    </header>
  );
};
