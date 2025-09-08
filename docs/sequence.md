```mermaid
sequenceDiagram
    autonumber
    participant W as Web Client (Apollo)
    participant API as API (Hono + GraphQL Yoga)
    participant WS as GraphQL WS
    participant PUB as PubSub (in API)
    participant REDIS as Redis (roundhouse:events)
    participant WORKER as Worker (discord.js)
    participant DIS as Discord API
    participant DB as Postgres (Prisma)
    participant OAI as OpenAI

    rect rgb(230, 246, 255)
    Note over W,API: Authentication (Discord OAuth via /auth/discord)
    W->>API: GET /auth/discord?redirect=...
    API-->>W: 302 Redirect to Discord OAuth (state)
    W->>DIS: User authorizes application
    DIS-->>API: GET /auth/discord/callback?code&state
    API->>DIS: POST /oauth2/token
    DIS-->>API: access_token
    API->>DIS: GET /users/@me
    DIS-->>API: user profile
    API->>API: Sign JWT (hono/jwt), set cookie
    API-->>W: 302 Redirect to WEB_ORIGIN
    W->>API: GraphQL queries with Cookie
    API->>API: getSessionUserFromRequest(cookie)
    end

    rect rgb(230, 255, 230)
    Note over DIS,W: Realtime Discord → UI via Worker → Redis → GraphQL Sub
    DIS-->>WORKER: Discord events (thread/message)
    WORKER->>WORKER: Adapt to AppEvent
    WORKER->>DB: Persist (upsert thread/author/message)
    WORKER->>REDIS: publish(AppEvent JSON)
    API->>REDIS: SUBSCRIBE roundhouse:events (once)
    REDIS-->>API: message(AppEvent)
    API->>PUB: publish(APP_EVENT_TOPIC, AppEvent)
    W->>WS: subscribe appEvent
    PUB-->>WS: push AppEvent
    WS-->>W: AppEvent delivered
    W->>W: Update Apollo cache/UI
    Note over API,PUB: services/realtimeEvents.ts + subscriptions/appEvent.ts
    end

    rect rgb(255, 245, 230)
    Note over W,DIS: Client mutations → Discord/DB → broadcast
    W->>API: GraphQL mutation (send/set/delete)
    API->>API: ensureAuth(ctx)
    alt Mutations touching Discord
        API->>DIS: REST (send message / update channel)
    end
    API->>DB: Update Prisma (thread/message)
    API->>REDIS: publish({ type: ThreadUpdate, thread })
    REDIS-->>API: message(ThreadUpdate)
    API->>PUB: publish(APP_EVENT_TOPIC, ThreadUpdate)
    PUB-->>WS: push ThreadUpdate
    WS-->>W: ThreadUpdate delivered
    W->>W: Update cache/UI
    end

    rect rgb(240, 240, 255)
    Note over W,OAI: AI summarization via streaming subscription
    W->>WS: subscribe summarizeThread(threadId)
    API->>DB: Load messages (+authors) for thread
    API->>OAI: chat.completions (stream: true)
    loop Stream tokens
        OAI-->>API: delta content
        API-->>W: summarizeThread chunk
    end
    end
```
