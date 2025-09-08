declare module "graphql-ws/use/ws" {
  export function useServer(
    options: {
      schema: any;
      context?: (ctx: any) => any | Promise<any>;
    },
    wsServer: any,
    keepAlive?: number
  ): { dispose: () => Promise<void> | void };
}
