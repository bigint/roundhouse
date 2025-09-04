import SchemaBuilder from "@pothos/core";
import type { Author } from "@roundhouse/data/discord";

export const builder = new SchemaBuilder<{ Context: { user: Author | null } }>(
  {}
);

builder.queryType({});
builder.mutationType({});
builder.subscriptionType({});
