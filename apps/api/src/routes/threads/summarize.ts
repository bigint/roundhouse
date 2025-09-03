import { prisma } from "@roundhouse/db";
import type { Context } from "hono";
import { stream } from "hono/streaming";
import OpenAI from "openai";
import { env } from "@/env";

const summarize = async (ctx: Context) => {
  const { id } = ctx.req.param();

  try {
    const messages = await prisma.message.findMany({
      include: { author: true },
      orderBy: { createdAt: "asc" },
      where: { threadId: id }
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

    return stream(ctx, async (s) => {
      ctx.header("Content-Type", "text/plain; charset=utf-8");
      ctx.header("Cache-Control", "no-cache");

      let aborted = false;
      s.onAbort(() => {
        aborted = true;
      });

      try {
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
          if (aborted) break;
          const delta = part.choices?.[0]?.delta?.content ?? "";
          if (delta) await s.write(delta);
        }
      } catch (e) {
        if (!aborted) {
          console.error("[API] Summarize stream failed", e);
          await s.write("\n[Error generating summary]");
        }
      }
    });
  } catch {
    return ctx.json({ error: "Failed to summarize thread" }, 502);
  }
};

export default summarize;
