import { prisma } from "@roundhouse/db";
import z from "zod";
import { snowflakeSchema } from "@/utils/constants";
import { builder } from "../builder";
import { ThreadsPageRef } from "../types";
import { ensureAuth, mapMessageFromDb } from "../utils";

builder.queryFields((t) => ({
  threads: t.field({
    args: {
      cursor: t.arg.string({ validate: snowflakeSchema }),
      query: t.arg.string({ validate: z.string().max(50) })
    },
    resolve: async (_root, args, ctx) => {
      ensureAuth(ctx);
      const cursor = args.cursor ?? undefined;
      const query = (args.query || "").trim();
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
        orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
        skip: cursor ? 1 : 0,
        take,
        where:
          query.length > 0
            ? {
                OR: [
                  { title: { contains: query, mode: "insensitive" } },
                  {
                    messages: {
                      some: {
                        content: { contains: query, mode: "insensitive" }
                      }
                    }
                  }
                ]
              }
            : undefined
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
          title: rest.title
        }))
      };
    },
    type: ThreadsPageRef
  })
}));
