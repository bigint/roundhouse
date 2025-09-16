import "dotenv/config";
import { REST } from "@discordjs/rest";
import { DISCORD_PARENT_CHANNEL_ID } from "@roundhouse/data/constants";
import { prisma } from "@roundhouse/db";
import { env } from "@/env";

type DiscordThread = {
  id: string;
  name?: string | null;
  parent_id?: string | null;
  thread_metadata?: {
    create_timestamp?: string | null;
    archived?: boolean;
  } | null;
};

type ThreadsResponse = {
  threads: DiscordThread[];
  has_more?: boolean;
};

type DiscordChannel = { id: string; guild_id: string };

const rest = new REST({ version: "10" }).setToken(env.DISCORD_TOKEN);

const restGet = async <T>(route: `/${string}`): Promise<T> => {
  const data = (await rest.get(route)) as T;
  await new Promise((r) => setTimeout(r, 250));
  return data;
};

const toThreadRow = (t: DiscordThread) => {
  const createdAtISO =
    t.thread_metadata?.create_timestamp ?? new Date().toISOString();
  return {
    createdAt: new Date(createdAtISO),
    id: t.id,
    parentId: t.parent_id ?? null,
    title: t.name ?? "Untitled"
  } as const;
};

const fetchChannel = async (channelId: string): Promise<DiscordChannel> => {
  return (await restGet(`/channels/${channelId}`)) as DiscordChannel;
};

const fetchActiveThreads = async (
  parentId: string
): Promise<DiscordThread[]> => {
  const channel = await fetchChannel(parentId);
  const guildId = channel.guild_id;
  const data = await restGet<ThreadsResponse>(
    `/guilds/${guildId}/threads/active`
  );
  const threads = data.threads ?? [];
  const filtered: DiscordThread[] = [];
  for (const t of threads) {
    if (t.parent_id === parentId) {
      filtered.push(t);
    }
  }
  return filtered;
};

const fetchArchivedThreads = async (
  parentId: string,
  visibility: "public" | "private"
): Promise<DiscordThread[]> => {
  const all: DiscordThread[] = [];
  let before: string | undefined;
  let page = 0;
  while (true) {
    const qs = new URLSearchParams();
    if (before) {
      qs.set("before", before);
    }
    qs.set("limit", "100");
    try {
      const data = await restGet<ThreadsResponse>(
        `/channels/${parentId}/threads/archived/${visibility}?${qs.toString()}`
      );
      const threads = data.threads ?? [];
      all.push(...threads);
      page++;
      console.info(
        `[BACKFILL] Fetched ${threads.length} ${visibility} archived threads (page ${page}).`
      );

      if (!data.has_more || threads.length === 0) {
        break;
      }

      const oldest = threads[threads.length - 1];
      const ts = oldest.thread_metadata?.create_timestamp;
      if (!ts) {
        break;
      }
      before = ts;
    } catch (e: any) {
      const message = e?.message || String(e);
      if (String(message).includes("403")) {
        console.warn(
          `[BACKFILL] 403 fetching ${visibility} archived threads. Skipping.`
        );
        break;
      }
      throw new Error(
        `Failed to fetch ${visibility} archived threads: ${message}`
      );
    }
  }
  return all;
};

type ApiUser = {
  id: string;
  username: string;
  bot?: boolean | null;
  avatar?: string | null;
};

type ApiMessage = {
  id: string;
  channel_id: string;
  content?: string | null;
  timestamp: string;
  edited_timestamp?: string | null;
  author: ApiUser;
};

const avatarURL = (u: ApiUser): string | null => {
  if (!u.avatar) {
    return null;
  }
  return `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png`;
};

const fetchAllMessages = async (threadId: string): Promise<ApiMessage[]> => {
  const all: ApiMessage[] = [];
  let before: string | undefined;
  let pageNo = 0;
  while (true) {
    const qs = new URLSearchParams();
    if (before) {
      qs.set("before", before);
    }
    qs.set("limit", "100");
    try {
      const page = await restGet<ApiMessage[]>(
        `/channels/${threadId}/messages?${qs.toString()}`
      );
      pageNo++;
      console.info(
        `[BACKFILL] Thread ${threadId}: fetched ${page.length} messages (page ${pageNo}).`
      );
      if (page.length === 0) {
        break;
      }
      for (const msg of page) all.push(msg);
      before = page[page.length - 1].id;
      if (page.length < 100) {
        break;
      }
    } catch (e: any) {
      const message = e?.message || String(e);
      if (String(message).includes("403")) {
        console.warn(
          `[BACKFILL] Thread ${threadId}: 403 fetching messages. Skipping.`
        );
        break;
      }
      throw new Error(`Failed to fetch messages for ${threadId}: ${message}`);
    }
  }
  return all;
};

const upsertMessages = async (threadId: string, msgs: ApiMessage[]) => {
  let inserted = 0;
  let updated = 0;
  for (const apiMsg of msgs) {
    const adapted: any = {
      author: {
        avatarURL: () => avatarURL(apiMsg.author),
        bot: apiMsg.author.bot ?? false,
        id: apiMsg.author.id,
        username: apiMsg.author.username
      },
      channelID: apiMsg.channel_id,
      content: apiMsg.content ?? "",
      id: apiMsg.id,
      timestamp: apiMsg.edited_timestamp ?? apiMsg.timestamp
    };

    try {
      await prisma.author.upsert({
        create: {
          avatarUrl: avatarURL(apiMsg.author),
          id: apiMsg.author.id,
          username: apiMsg.author.username
        },
        update: {
          avatarUrl: avatarURL(apiMsg.author),
          username: apiMsg.author.username
        },
        where: { id: apiMsg.author.id }
      });
    } catch (e) {
      console.error(`[BACKFILL] Failed author upsert ${apiMsg.author.id}`, e);
    }

    try {
      const adaptedCreatedAt = new Date(adapted.timestamp);
      const upsertedMessage = await prisma.message.upsert({
        create: {
          authorId: apiMsg.author.id,
          content: adapted.content,
          createdAt: adaptedCreatedAt,
          id: adapted.id,
          isBot: Boolean(apiMsg.author.bot),
          threadId
        },
        update: {
          content: adapted.content,
          isBot: Boolean(apiMsg.author.bot)
        },
        where: { id: adapted.id }
      });

      const isNewMessage =
        upsertedMessage.createdAt.getTime() === adaptedCreatedAt.getTime();

      if (isNewMessage) {
        inserted++;
      } else {
        updated++;
      }
    } catch (e) {
      console.error(`[BACKFILL] Failed message upsert ${apiMsg.id}`, e);
    }
  }
  return { inserted, updated };
};

const upsertThreads = async (threads: DiscordThread[]) => {
  let inserted = 0;
  let updated = 0;
  for (const t of threads) {
    const row = toThreadRow(t);
    try {
      const upsertedThread = await prisma.thread.upsert({
        create: row,
        update: { parentId: row.parentId, title: row.title },
        where: { id: row.id }
      });

      if (upsertedThread.createdAt.getTime() === row.createdAt.getTime()) {
        inserted++;
      } else {
        updated++;
      }
    } catch (e) {
      console.error(`[BACKFILL] Failed upsert for thread ${t.id}`, e);
    }
  }
  return { inserted, updated };
};

const main = async () => {
  if (!DISCORD_PARENT_CHANNEL_ID) {
    throw new Error(
      "DISCORD_PARENT_CHANNEL_ID is empty. Set it in packages/data/constants.ts."
    );
  }

  console.info("[BACKFILL] Starting thread backfill...");
  await prisma.$connect();

  const parentId = DISCORD_PARENT_CHANNEL_ID;
  const allThreads = new Map<string, DiscordThread>();

  try {
    const active = await fetchActiveThreads(parentId);
    for (const t of active) {
      allThreads.set(t.id, t);
    }
    console.info(`[BACKFILL] Active threads: ${active.length}`);
  } catch (e) {
    console.warn(`[BACKFILL] Skipping active threads: ${(e as Error).message}`);
  }

  try {
    const pub = await fetchArchivedThreads(parentId, "public");
    for (const t of pub) {
      allThreads.set(t.id, t);
    }
    console.info(`[BACKFILL] Public archived threads: ${pub.length}`);
  } catch (e) {
    console.warn(
      `[BACKFILL] Skipping public archived threads: ${(e as Error).message}`
    );
  }

  try {
    const priv = await fetchArchivedThreads(parentId, "private");
    for (const t of priv) {
      allThreads.set(t.id, t);
    }
    console.info(`[BACKFILL] Private archived threads: ${priv.length}`);
  } catch (e) {
    console.warn(
      `[BACKFILL] Skipping private archived threads: ${(e as Error).message}`
    );
  }

  const list = Array.from(allThreads.values());
  console.info(`[BACKFILL] Total unique threads to upsert: ${list.length}`);

  const { inserted, updated } = await upsertThreads(list);
  console.info(
    `[BACKFILL] Done. Inserted: ${inserted}, Updated: ${updated}, Total: ${list.length}`
  );

  for (const t of list) {
    try {
      console.info(`[BACKFILL] Messages: fetching for thread ${t.id}...`);
      const msgs = await fetchAllMessages(t.id);
      const res = await upsertMessages(t.id, msgs);
      console.info(
        `[BACKFILL] Messages: upserted for ${t.id}. Inserted: ${res.inserted}, Updated: ${res.updated}, Total: ${msgs.length}`
      );
    } catch (e) {
      console.warn(
        `[BACKFILL] Messages: failed for ${t.id}: ${(e as Error).message}`
      );
    }
  }
};

main()
  .catch((e) => {
    console.error("[BACKFILL] Fatal error", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect().catch(() => {});
  });
