import { prisma } from "@roundhouse/db";
import ensureAuth from "@/utils/ensureAuth";
import { builder } from "../builder";
import { MessageRef } from "../types";
import { mapMessageFromDb } from "../utils";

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

      return rows.map((m) =>
        mapMessageFromDb(m as unknown as Parameters<typeof mapMessageFromDb>[0])
      );
    },
    type: [MessageRef]
  })
}));
