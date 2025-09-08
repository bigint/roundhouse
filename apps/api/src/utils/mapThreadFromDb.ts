import type { Priority, Status, Thread, Topic } from "@roundhouse/data/discord";
import mapMessageFromDb from "@/utils/mapMessageFromDb";

type DbThread = {
  id: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
  parentId: string | null;
  status: Status;
  priority: Priority;
  topic: Topic;
  _count: { messages: number };
  messages: Array<
    | {
        id: string;
        threadId: string;
        content: string;
        createdAt: Date;
        isBot: boolean | null;
        author: {
          id: string;
          username: string;
          avatarUrl: string | null;
        } | null;
      }
    | undefined
  >;
};

const mapThreadFromDb = (row: DbThread): Thread => ({
  createdAt: row.createdAt.toISOString(),
  id: row.id,
  latestMessage: row.messages[0]
    ? mapMessageFromDb(
        row.messages[0] as unknown as Parameters<typeof mapMessageFromDb>[0]
      )
    : undefined,
  messageCount: row._count.messages ?? 0,
  parentId: row.parentId ?? undefined,
  priority: row.priority as Priority,
  status: row.status as Status,
  title: row.title,
  topic: row.topic as Topic
});

export default mapThreadFromDb;
