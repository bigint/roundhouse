import {
  ApolloClient,
  ApolloLink,
  HttpLink,
  InMemoryCache,
  Observable,
  split
} from "@apollo/client/core";
import { getMainDefinition } from "@apollo/client/utilities";
import { print } from "graphql";
import type { ExecutionResult } from "graphql-sse";
import { createClient as createSSEClient } from "graphql-sse";
import { API_URL } from "@/config";

const httpLink = new HttpLink({
  credentials: "include",
  uri: `${API_URL}/graphql`
});

// SSE link for subscriptions (GraphQL over SSE)
const sseClient = createSSEClient({
  credentials: "include",
  url: `${API_URL}/graphql`
});

const sseLink = new ApolloLink((operation) => {
  return new Observable<ExecutionResult<any>>((observer) => {
    const dispose = sseClient.subscribe(
      {
        operationName: operation.operationName,
        query: print(operation.query as any),
        variables: operation.variables
      },
      {
        complete: () => observer.complete(),
        error: (err) => observer.error(err),
        next: (data) => observer.next(data as ExecutionResult<any>)
      }
    );
    return () => dispose();
  });
});

const splitLink = split(
  ({ query }) => {
    const def = getMainDefinition(query);
    return (
      def.kind === "OperationDefinition" && def.operation === "subscription"
    );
  },
  sseLink,
  httpLink
);

export const apolloClient = new ApolloClient({
  cache: new InMemoryCache(),
  link: splitLink
});
