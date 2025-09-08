import { prisma } from "@roundhouse/db";
import OpenAI from "openai";
import { env } from "@/env";
import { snowflakeSchema } from "@/utils/constants";
import ensureAuth from "@/utils/ensureAuth";
import { builder } from "../builder";

builder.subscriptionFields((t) => ({
  summarizeThread: t.field({
    args: {
      threadId: t.arg.id({ required: true, validate: snowflakeSchema })
    },
    resolve: (chunk: string) => chunk,
    subscribe: async (_root, args, ctx) => {
      ensureAuth(ctx);

      const messages = await prisma.message.findMany({
        include: { author: true },
        orderBy: { createdAt: "asc" },
        where: { threadId: String(args.threadId) }
      });

      const transcript = messages
        .map((m) => {
          const author = m.author?.username ?? (m.isBot ? "Bot" : "User");
          const content = (m.content || "").slice(0, 2000);
          return `- ${author}: ${content}`;
        })
        .join("\n");

      const prompt = [
        "Summarize this Discord support thread as an internal note.",
        "Focus on: context, key issues, steps taken, current status, unresolved items, and next actions.",
        "Keep it concise in 6-10 bullet points, then a one-line TL;DR.",
        "Avoid quoting every message; synthesize and be specific.",
        `\nConversation:\n${transcript}`
      ].join("\n");

      const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });

      async function* stream() {
        const completion = await openai.chat.completions.create({
          max_tokens: 800,
          messages: [
            {
              content:
                "You are a helpful assistant that writes crisp, actionable summaries for support conversations.",
              role: "system"
            },
            { content: prompt, role: "user" }
          ],
          model: "gpt-4o-mini",
          stream: true,
          temperature: 0.3
        });

        for await (const part of completion) {
          const delta = part.choices?.[0]?.delta?.content ?? "";
          if (delta) {
            yield delta;
          }
        }
      }

      return stream();
    },
    type: "String"
  })
}));
