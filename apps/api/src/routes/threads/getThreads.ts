import { prisma } from "@roundhouse/db";
import type { Context } from "hono";

const getThreads = async (ctx: Context) => {
  try {
    const cursor = ctx.req.query("cursor") || undefined;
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

    return ctx.json({
      nextCursor:
        threads.length === take ? threads[threads.length - 1]?.id : null,
      threads: threads.map(({ _count, messages, ...rest }) => ({
        ...rest,
        latestMessage: messages[0] ?? undefined,
        messageCount: _count.messages ?? 0
      }))
    });
  } catch {
    return ctx.json({ error: "Failed to fetch threads" }, 502);
  }
};

export default getThreads;
