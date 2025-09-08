import type { Priority, Status, Topic } from "@roundhouse/data/discord";
import { prisma } from "@roundhouse/db";
import z from "zod";
import { snowflakeSchema } from "@/utils/constants";
import ensureAuth from "@/utils/ensureAuth";
import mapMessageFromDb from "@/utils/mapMessageFromDb";
import { builder } from "../builder";
import { PriorityEnum, StatusEnum, ThreadsPageRef } from "../types";

builder.queryFields((t) => ({
  threads: t.field({
    args: {
      cursor: t.arg.string({ validate: snowflakeSchema }),
      priority: t.arg({ type: PriorityEnum }),
      query: t.arg.string({ validate: z.string().max(50) }),
      status: t.arg({ type: StatusEnum })
    },
    resolve: async (_root, args, ctx) => {
      ensureAuth(ctx);
      const cursor = args.cursor ?? undefined;
      const query = (args.query || "").trim();
      const status = args.status;
      const priority = args.priority;
      const take = 20;
      const where: any =
        query.length > 0
          ? {
              OR: [
                { title: { contains: query, mode: "insensitive" } },
                {
                  messages: {
                    some: { content: { contains: query, mode: "insensitive" } }
                  }
                }
              ]
            }
          : {};

      if (status) where.status = status;
      if (priority) where.priority = priority;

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
        orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
        skip: cursor ? 1 : 0,
        take,
        where: Object.keys(where).length ? where : undefined
      });

      return {
        cursor:
          threads.length === take
            ? (threads[threads.length - 1]?.id ?? null)
            : null,
        items: threads.map(({ _count, messages, parentId, ...rest }) => ({
          createdAt: rest.createdAt.toISOString(),
          id: rest.id,
          latestMessage: messages[0]
            ? mapMessageFromDb(
                messages[0] as unknown as Parameters<typeof mapMessageFromDb>[0]
              )
            : undefined,
          messageCount: _count.messages ?? 0,
          parentId: parentId ?? undefined,
          priority: rest.priority as Priority,
          status: rest.status as Status,
          title: rest.title,
          topic: rest.topic as Topic
        }))
      };
    },
    type: ThreadsPageRef
  })
}));
