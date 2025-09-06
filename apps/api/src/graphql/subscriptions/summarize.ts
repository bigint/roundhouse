import OpenAI from "openai";
import { env } from "@/env";
import { buildSummaryPrompt, fetchTranscript } from "@/services/summarize";
import { builder } from "../builder";
import { ensureAuth } from "../utils";

builder.subscriptionFields((t) => ({
  summarizeThread: t.field({
    args: { threadId: t.arg.id({ required: true }) },
    resolve: (chunk: string) => chunk,
    subscribe: async (_root, args, ctx) => {
      ensureAuth(ctx);

      const transcript = await fetchTranscript(String(args.threadId));
      const prompt = buildSummaryPrompt(transcript);

      return streamOpenAI(prompt, env.OPENAI_API_KEY);
    },
    type: "String"
  })
}));

function streamOpenAI(prompt: string, apiKey?: string) {
  if (!apiKey) throw new Error("Missing OPENAI_API_KEY");
  const openai = new OpenAI({ apiKey });
  return (async function* () {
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
      if (delta) yield delta;
    }
  })();
}
