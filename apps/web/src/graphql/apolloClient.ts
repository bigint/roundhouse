import {
  ApolloClient,
  ApolloLink,
  HttpLink,
  InMemoryCache
} from "@apollo/client/core";
import { RetryLink } from "@apollo/client/link/retry";
import { GraphQLWsLink } from "@apollo/client/link/subscriptions";
import { getMainDefinition } from "@apollo/client/utilities";
import { createClient as createWSClient } from "graphql-ws";
import { API_URL } from "@/config";

const httpLink = new HttpLink({
  credentials: "include",
  includeExtensions: false,
  uri: `${API_URL}/graphql`
});

const retryLink = new RetryLink({
  attempts: { max: 3, retryIf: (error) => Boolean(error) },
  delay: { initial: 200, jitter: true, max: Number.POSITIVE_INFINITY }
});

const wsUrl = `${API_URL.replace(/^http/, "ws")}/graphql`;
const wsClient = createWSClient({ url: wsUrl });
const wsLink = new GraphQLWsLink(wsClient);

const splitLink = ApolloLink.split(
  ({ query }) => {
    const def = getMainDefinition(query);
    return (
      def.kind === "OperationDefinition" && def.operation === "subscription"
    );
  },
  wsLink,
  ApolloLink.from([retryLink, httpLink])
);

export const apolloClient = new ApolloClient({
  cache: new InMemoryCache(),
  link: splitLink
});
