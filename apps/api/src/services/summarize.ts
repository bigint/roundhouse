import { prisma } from "@roundhouse/db";

export const fetchTranscript = async (threadId: string) => {
  const messages = await prisma.message.findMany({
    include: { author: true },
    orderBy: { createdAt: "asc" },
    where: { threadId }
  });

  return messages
    .map((m) => {
      const author = m.author?.username ?? (m.isBot ? "Bot" : "User");
      const content = (m.content || "").slice(0, 2000);
      return `- ${author}: ${content}`;
    })
    .join("\n");
};

export const buildSummaryPrompt = (transcript: string) =>
  [
    "Summarize this Discord support thread as an internal note.",
    "Focus on: context, key issues, steps taken, current status, unresolved items, and next actions.",
    "Keep it concise in 6-10 bullet points, then a one-line TL;DR.",
    "Avoid quoting every message; synthesize and be specific.",
    `\nConversation:\n${transcript}`
  ].join("\n");
