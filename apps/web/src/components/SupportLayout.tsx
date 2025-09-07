import { useQuery } from "@apollo/client/react";
import { useMemo, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { LoginPrompt } from "@/components/LoginPrompt";
import { MessageForm } from "@/components/MessageForm";
import { useThreadUIStore } from "@/components/stores/thread";
import MessagesPanel from "@/components/support/MessagesPanel";
import ThreadHeader from "@/components/support/ThreadHeader";
import TicketsSidebar from "@/components/support/TicketsSidebar";
import {
  MessagesDocument,
  type MessagesQuery,
  type ThreadFieldsFragment,
  ThreadsDocument
} from "@/graphql/generated/graphql";
import { useAuth } from "@/hooks/useAuth";
import { useGlobalEvents } from "@/hooks/useGlobalEvents";

export const SupportLayout = () => {
  const { user } = useAuth();
  useGlobalEvents(Boolean(user));

  const [query, setQuery] = useState("");
  const activeThreadId = useThreadUIStore((s) => s.activeThreadId);
  const setActiveThreadId = useThreadUIStore((s) => s.setActiveThreadId);

  const {
    data: threadsData,
    loading: loadingThreads,
    error: threadsError
  } = useQuery(ThreadsDocument, {
    fetchPolicy: "cache-and-network",
    skip: !user,
    variables: { cursor: null }
  });

  const threads = useMemo(
    () => (threadsData?.threads?.items ?? []) as ThreadFieldsFragment[],
    [threadsData]
  );

  const filteredThreads = useMemo(
    () =>
      threads
        .filter((t) =>
          (t.title ?? "").toLowerCase().includes(query.trim().toLowerCase())
        )
        .slice(0, 200),
    [threads, query]
  );

  const { data: messagesData, loading: loadingMessages } = useQuery(
    MessagesDocument,
    {
      fetchPolicy: "cache-and-network",
      skip: !activeThreadId,
      variables: { threadId: activeThreadId as string }
    }
  );

  const messages = (messagesData?.messages ?? []) as NonNullable<
    MessagesQuery["messages"]
  >;

  const activeThread = useMemo(
    () => threads.find((t) => (t.id ?? "") === (activeThreadId ?? "")) ?? null,
    [threads, activeThreadId]
  );

  // scroller handled inside MessagesPanel

  if (!user) {
    return <LoginPrompt />;
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <AppHeader />
      <div className="flex min-h-0 flex-1">
        <TicketsSidebar
          activeThreadId={activeThreadId}
          error={threadsError}
          loading={loadingThreads}
          onQueryChange={setQuery}
          onSelect={(id) => setActiveThreadId(id)}
          query={query}
          threads={filteredThreads}
        />
        <main className="flex min-h-0 min-w-0 flex-1 flex-col">
          <ThreadHeader messagesCount={messages.length} thread={activeThread} />
          <section className="flex min-h-0 flex-1 flex-col">
            <MessagesPanel
              activeThreadId={activeThreadId}
              loading={loadingMessages}
              messages={messages}
            />
            {activeThreadId ? <MessageForm /> : null}
          </section>
        </main>
      </div>
    </div>
  );
};

export default SupportLayout;
