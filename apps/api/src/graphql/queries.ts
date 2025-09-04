import type {
  Message as AppMessage,
  Thread as AppThread
} from "@roundhouse/data/discord";
import { prisma } from "@roundhouse/db";
import { builder } from "./builder";
import { AuthorRef, MessageRef, ThreadsPageRef } from "./types";
import { ensureAuth, mapMessageFromDb } from "./utils";

builder.queryFields((t) => ({
  me: t.field({
    nullable: true,
    resolve: (_root, _args, ctx) => ctx.user,
    type: AuthorRef
  }),
  messages: t.field({
    args: { threadId: t.arg.id({ required: true }) },
    resolve: async (_root, args, ctx) => {
      ensureAuth(ctx);
      const rows = await prisma.message.findMany({
        include: { author: true },
        orderBy: { createdAt: "asc" },
        take: 100,
        where: { threadId: String(args.threadId) }
      });
      const messages: AppMessage[] = rows.map((m) =>
        mapMessageFromDb(m as unknown as Parameters<typeof mapMessageFromDb>[0])
      );
      return messages;
    },
    type: [MessageRef]
  }),
  threads: t.field({
    args: { cursor: t.arg.string({ required: false }) },
    resolve: async (_root, args, ctx) => {
      ensureAuth(ctx);
      const cursor = args.cursor ?? undefined;
      const take = 20;
      const threads = await prisma.thread.findMany({
        cursor: cursor ? { id: cursor } : undefined,
        include: {
          _count: { select: { messages: true } },
          messages: {
            include: { author: true },
            orderBy: { createdAt: "desc" },
            take: 1
          }
        },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip: cursor ? 1 : 0,
        take
      });

      const mapped: AppThread[] = threads.map(
        ({ _count, messages, parentId, ...rest }) => ({
          createdAt: rest.createdAt.toISOString(),
          id: rest.id,
          latestMessage: messages[0]
            ? mapMessageFromDb(
                messages[0] as unknown as Parameters<typeof mapMessageFromDb>[0]
              )
            : undefined,
          messageCount: _count.messages ?? 0,
          parentId: parentId ?? undefined,
          title: rest.title
        })
      );

      return {
        nextCursor:
          threads.length === take
            ? (threads[threads.length - 1]?.id ?? null)
            : null,
        threads: mapped
      } satisfies { threads: AppThread[]; nextCursor: string | null };
    },
    type: ThreadsPageRef
  })
}));
