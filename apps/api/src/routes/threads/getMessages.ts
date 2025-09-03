import { prisma } from "@roundhouse/db";
import type { Context } from "hono";

const getMessages = async (ctx: Context) => {
  const { id } = ctx.req.param();

  try {
    const messages = await prisma.message.findMany({
      include: { author: true },
      orderBy: { createdAt: "asc" },
      take: 100,
      where: { threadId: id }
    });

    return ctx.json({ messages });
  } catch {
    return ctx.json({ error: "Failed to fetch messages" }, 502);
  }
};

export default getMessages;
