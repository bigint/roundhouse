import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  config: {
    inlineFragmentTypes: "combine",
    noGraphQLTag: true
  },
  documents: "./src/graphql/documents/**/*.{gql,graphql}",
  generates: {
    "src/graphql/generated/graphql.ts": {
      config: {
        addDocBlocks: false,
        disableDescriptions: true,
        useTypeImports: true
      },
      plugins: ["typescript", "typescript-operations", "typed-document-node"]
    },
    "src/graphql/generated/possible-types.ts": {
      plugins: ["fragment-matcher"]
    }
  },
  hooks: { afterAllFileWrite: ["biome format --write ."] },
  overwrite: true,
  schema: "http://localhost:4784/graphql"
};

export default config;
