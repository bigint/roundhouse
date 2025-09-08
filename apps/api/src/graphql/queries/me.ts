import { builder } from "../builder";
import { AuthorRef } from "../types";

builder.queryFields((t) => ({
  me: t.field({
    nullable: true,
    resolve: (_root, _args, ctx) => ctx.user,
    type: AuthorRef
  })
}));
