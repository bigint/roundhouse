# API

GraphQL endpoint is available at `/graphql` using Pothos schema builder and GraphQL Yoga. Subscriptions are supported over WebSocket (`graphql-ws`).

- Playground: enabled in non-production at `/graphql` (GraphiQL)
- Auth: uses the existing session cookie; GraphQL context includes `user` when authenticated
- Subscriptions: WebSocket protocol; clients should use `graphql-ws` (e.g., Apollo `GraphQLWsLink`)

Main operations implemented:

- Query `me`: current user
- Query `threads(cursor)`: paginated threads with latest message
- Query `threadsCount`: total number of support threads
- Query `messages(threadId)`: messages in a thread
- Mutation `sendMessage(threadId, content)`: send a Discord message
- Mutation `deleteMessage(threadId, messageId)`: delete a Discord message
- Subscription `appEvent`: union stream of thread/message/typing events
