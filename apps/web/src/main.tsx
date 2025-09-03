import "./font.css";
import "./styles.css";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Home from "@/components/pages/Home";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      staleTime: 15_000
    }
  }
});

createRoot(document.getElementById("_roundhouse_") as HTMLElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <Home />
      <ReactQueryDevtools buttonPosition="bottom-left" initialIsOpen={false} />
    </QueryClientProvider>
  </StrictMode>
);
