declare namespace NodeJS {
  interface ProcessEnv {
    DATABASE_URL: string;
    DISCORD_TOKEN: string;
    REDIS_URL: string;
    OPENAI_API_KEY: string;
  }
}
