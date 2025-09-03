# API

GraphQL endpoint is available at `/graphql` using Pothos schema builder and GraphQL Yoga. Subscriptions are supported over Server-Sent Events (SSE).

- Playground: enabled in non-production at `/graphql` (GraphiQL)
- Auth: uses the existing session cookie; GraphQL context includes `user` when authenticated
- Subscriptions: SSE protocol; clients should use `graphql-sse` or an Apollo SSE link

Main operations implemented:

- Query `me`: current user
- Query `threads(cursor)`: paginated threads with latest message
- Query `messages(threadId)`: messages in a thread
- Mutation `sendMessage(threadId, content)`: send a Discord message
- Mutation `deleteMessage(threadId, messageId)`: delete a Discord message
- Subscription `appEvent`: union stream of thread/message/typing events
