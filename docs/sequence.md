```mermaid
sequenceDiagram
  autonumber
  actor User as Discord User / Bot
  participant DG as Discord Gateway
  participant Worker as Worker (discord.js)
  participant Redis as Redis channel "roundhouse:events"
  participant API as API Server (GraphQL)
  participant DB as Postgres (Prisma)
  participant Web as Web Client

  User->>DG: Send message / action
  DG-->>Worker: MESSAGE_CREATE / UPDATE
  Worker->>Worker: Build AppEvent payload
  Worker->>DB: Upsert thread/message
  Worker-->>Redis: publish(JSON.stringify(AppEvent))

  Web->>API: GraphQL subscribe appEvent(threadId) with auth
  API-->>Redis: subscribe("roundhouse:events")

  Redis-->>API: AppEvent payload
  API-->>Web: Push subscription payload (WS/SSE)

  Web->>API: Query threads/messages
  API->>DB: Read / Write rows
  DB-->>API: Result
  API-->>Web: Query result
```

[Open In Playground](https://is.gd/ZOutWX)
