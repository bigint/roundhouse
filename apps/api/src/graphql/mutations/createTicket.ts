import z from "zod";
import { env } from "@/env";
import { builder } from "../builder";

builder.mutationFields((t) => ({
  createTicket: t.field({
    args: {
      email: t.arg.string({ required: true, validate: z.string().email() }),
      issue: t.arg.string({
        required: true,
        validate: z.string().min(3).max(10000)
      }),
      name: t.arg.string({ required: true, validate: z.string().min(2) }),
      title: t.arg.string({
        required: true,
        validate: z.string().min(3).max(5000)
      })
    },
    resolve: async (_root, args) => {
      if (!env.DISCORD_WEBHOOK_URL) {
        throw new Error("Missing DISCORD_WEBHOOK_URL");
      }

      const contentLines = [
        `- Title: ${args.title}`,
        `- Name: ${args.name}`,
        `- Email: ${args.email}`,
        "- Description:",
        args.issue.trim()
      ];
      const res = await fetch(env.DISCORD_WEBHOOK_URL, {
        body: JSON.stringify({
          allowed_mentions: { parse: [] },
          content: contentLines.join("\n"),
          thread_name: args.title,
          username: "Roundhouse Support"
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST"
      });

      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        console.error("[createTicket] webhook error", j);
        throw new Error("Failed to create Discord thread");
      }

      return true;
    },
    type: "Boolean"
  })
}));
