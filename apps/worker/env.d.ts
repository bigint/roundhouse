declare namespace NodeJS {
  interface ProcessEnv {
    DISCORD_TOKEN: string;
    DATABASE_URL: string;
    REDIS_URL: string;
  }
}
