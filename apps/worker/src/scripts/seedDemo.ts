import "dotenv/config";
import { REST } from "@discordjs/rest";
import { DISCORD_PARENT_CHANNEL_ID } from "@roundhouse/data/constants";
import { env } from "@/env";

type ApiChannel = {
  id: string;
  type: number;
};

type ApiThread = {
  id: string;
  name?: string | null;
  parent_id?: string | null;
};

const rest = new REST({ version: "10" }).setToken(env.DISCORD_TOKEN);

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const restGet = async <T>(route: string): Promise<T> => {
  const data = (await rest.get(route as any)) as T;
  await sleep(250);
  return data;
};

const restPost = async <T>(route: string, body: any): Promise<T> => {
  const data = (await rest.post(route as any, { body })) as T;
  await sleep(250);
  return data;
};

const getParent = async (parentId: string): Promise<ApiChannel> => {
  return (await restGet(`/channels/${parentId}`)) as ApiChannel;
};

const AUTO_ARCHIVE_MINUTES = 60;

const WORDS = (
  "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua " +
  "ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse " +
  "cillum dolore eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt in culpa qui officia deserunt mollit anim id est laborum " +
  "curabitur pretium tincidunt lacus nulla gravida orci a odio nullam various turpis et commodo pharetra est eros bibendum elit nec luctus magna felis sollicitudin mauris " +
  "phasellus porta fusce suscipit various mi cum sociis natoque penatibus et magnis dis parturient montes nascetur ridiculous mus"
)
  .split(/\s+/)
  .filter(Boolean);

const QUOTES = [
  "Simplicity is the soul of efficiency.",
  "Programs must be written for people to read.",
  "Premature optimization is the root of all evil.",
  "First, solve the problem. Then, write the code.",
  "Code is like humor. When you have to explain it, it’s bad.",
  "Before software can be reusable it first has to be usable.",
  "Talk is cheap. Show me the code.",
  "Deleted code is debugged code.",
  "Make it work, make it right, make it fast.",
  "Controlling complexity is the essence of computer programming."
];

const rand = (n: number) => Math.floor(Math.random() * n);
const choice = <T>(arr: T[]) => arr[rand(arr.length)];

const randomLorem = (min = 6, max = 22) => {
  const len = min + rand(Math.max(1, max - min + 1));
  const words = Array.from({ length: len }, () => choice(WORDS));
  let s = words.join(" ");
  s = s.charAt(0).toUpperCase() + s.slice(1);
  const end = choice([".", ".", ".", "!", "?"]);
  return s + end;
};

const randomContent = () =>
  Math.random() < 0.5 ? choice(QUOTES) : randomLorem();

const createForumThread = async (
  parentId: string,
  name: string,
  initial: string
): Promise<ApiThread> => {
  const body = {
    auto_archive_duration: AUTO_ARCHIVE_MINUTES,
    message: { content: initial },
    name
  };
  return (await restPost(`/channels/${parentId}/threads`, body)) as ApiThread;
};

const createTextThread = async (
  parentId: string,
  name: string
): Promise<ApiThread> => {
  const GUILD_PUBLIC_THREAD = 11;
  const body = {
    auto_archive_duration: AUTO_ARCHIVE_MINUTES,
    name,
    type: GUILD_PUBLIC_THREAD
  };
  return (await restPost(`/channels/${parentId}/threads`, body)) as ApiThread;
};

const createThreadFromMessage = async (
  parentId: string,
  name: string,
  content: string
): Promise<ApiThread> => {
  const msg = (await restPost(`/channels/${parentId}/messages`, {
    content
  })) as { id: string };
  return (await restPost(`/channels/${parentId}/messages/${msg.id}/threads`, {
    auto_archive_duration: AUTO_ARCHIVE_MINUTES,
    name
  })) as ApiThread;
};

const sendMessage = async (threadId: string, content: string) => {
  await restPost(`/channels/${threadId}/messages`, { content });
};

const main = async () => {
  if (!DISCORD_PARENT_CHANNEL_ID) {
    throw new Error(
      "DISCORD_PARENT_CHANNEL_ID is empty. Set it in packages/data/constants.ts."
    );
  }

  const parentId = DISCORD_PARENT_CHANNEL_ID;
  console.info(`[SEED] Seeding demo into parent ${parentId}...`);

  const parent = await getParent(parentId);
  const isForum = parent.type === 15;

  const createdThreads: ApiThread[] = [];

  for (let i = 1; i <= 1; i++) {
    const name = `Demo Thread ${i}`;
    try {
      let thread: ApiThread;
      if (isForum) {
        thread = await createForumThread(parentId, name, randomContent());
      } else {
        try {
          thread = await createTextThread(parentId, name);
        } catch (e: any) {
          console.warn(
            `[SEED] Text thread create failed, retrying via message: ${e?.message || e}`
          );
          thread = await createThreadFromMessage(
            parentId,
            name,
            randomContent()
          );
        }
      }
      createdThreads.push(thread);
      console.info(`[SEED] Created thread ${thread.id} (${name})`);
      await sleep(500);
    } catch (e) {
      console.error(`[SEED] Failed to create thread ${name}`, e);
    }
  }

  for (const thread of createdThreads) {
    console.info(`[SEED] Posting messages to ${thread.id}...`);
    for (let j = 1; j <= 50; j++) {
      try {
        await sendMessage(thread.id, randomContent());
        console.info(`[SEED] Sent message ${j}/20 to ${thread.id}`);
      } catch (e) {
        console.error(`[SEED] Failed to send message ${j} to ${thread.id}`, e);
      }
      await sleep(1000);
    }
  }

  console.info(
    `[SEED] Done. Created ${createdThreads.length} threads and posted 20 messages in each.`
  );
};

main().catch((e) => {
  console.error("[SEED] Fatal error", e);
  process.exit(1);
});
