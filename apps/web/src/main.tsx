import "./font.css";
import "./styles.css";

import { ApolloProvider } from "@apollo/client/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Home from "@/components/pages/Home";
import PublicTicketForm from "@/components/pages/PublicTicketForm";
import { apolloClient } from "@/graphql/apolloClient";

createRoot(document.getElementById("_roundhouse_") as HTMLElement).render(
  <StrictMode>
    <ApolloProvider client={apolloClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<Home />} path="/" />
          <Route element={<PublicTicketForm />} path="/form" />
        </Routes>
      </BrowserRouter>
    </ApolloProvider>
  </StrictMode>
);
