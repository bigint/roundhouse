import SchemaBuilder from "@pothos/core";
import ValidationPlugin from "@pothos/plugin-validation";
import type { Author } from "@roundhouse/data/discord";

export const builder = new SchemaBuilder<{ Context: { user: Author | null } }>({
  plugins: [ValidationPlugin]
});

builder.queryType({});
builder.mutationType({});
builder.subscriptionType({});
