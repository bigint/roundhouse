import "./font.css";
import "./styles.css";

import { ApolloProvider } from "@apollo/client/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "sonner";
import Home from "@/components/pages/Home";
import { apolloClient } from "@/graphql/apolloClient";

createRoot(document.getElementById("_roundhouse_") as HTMLElement).render(
  <StrictMode>
    <ApolloProvider client={apolloClient}>
      <Toaster position="bottom-right" />
      <Home />
    </ApolloProvider>
  </StrictMode>
);
