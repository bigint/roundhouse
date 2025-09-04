import {
  ApolloClient,
  ApolloLink,
  HttpLink,
  InMemoryCache,
  split
} from "@apollo/client/core";
import { GraphQLWsLink } from "@apollo/client/link/subscriptions";
import { getMainDefinition } from "@apollo/client/utilities";
import { createClient as createWSClient } from "graphql-ws";
import { API_URL } from "@/config";
import possibleTypes from "@/graphql/generated/possible-types";

const httpLink = new HttpLink({
  credentials: "include",
  includeExtensions: false,
  uri: `${API_URL}/graphql`
});

const stripExtensionsLink = new ApolloLink((operation, forward) => {
  (operation as any).extensions = undefined;
  return forward(operation);
});

const wsUrl = `${API_URL.replace(/^http/, "ws")}/graphql`;
const wsClient = createWSClient({ url: wsUrl });
const wsLink = new GraphQLWsLink(wsClient);

const splitLink = split(
  ({ query }) => {
    const def = getMainDefinition(query);
    return (
      def.kind === "OperationDefinition" && def.operation === "subscription"
    );
  },
  wsLink,
  stripExtensionsLink.concat(httpLink)
);

export const apolloClient = new ApolloClient({
  cache: new InMemoryCache({ possibleTypes: possibleTypes.possibleTypes }),
  link: splitLink
});
