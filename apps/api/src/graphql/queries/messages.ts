import type { Message } from "@roundhouse/data/discord";
import { prisma } from "@roundhouse/db";
import { builder } from "../builder";
import { MessageRef } from "../types";
import { ensureAuth, mapMessageFromDb } from "../utils";

builder.queryFields((t) => ({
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
      const messages: Message[] = rows.map((m) =>
        mapMessageFromDb(m as unknown as Parameters<typeof mapMessageFromDb>[0])
      );
      return messages;
    },
    type: [MessageRef]
  })
}));
