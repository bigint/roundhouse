import type { TypedDocumentNode as DocumentNode } from "@graphql-typed-document-node/core";
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = {
  [K in keyof T]: T[K];
};
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]?: Maybe<T[SubKey]>;
};
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]: Maybe<T[SubKey]>;
};
export type MakeEmpty<
  T extends { [key: string]: unknown },
  K extends keyof T
> = { [_ in K]?: never };
export type Incremental<T> =
  | T
  | {
      [P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never;
    };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string };
  String: { input: string; output: string };
  Boolean: { input: boolean; output: boolean };
  Int: { input: number; output: number };
  Float: { input: number; output: number };
};

export type AppEvent =
  | MessageDeleteEvent
  | MessageEvent
  | ThreadCreateEvent
  | ThreadDeleteEvent;

export type Author = {
  __typename?: "Author";
  avatarUrl?: Maybe<Scalars["String"]["output"]>;
  id?: Maybe<Scalars["ID"]["output"]>;
  username?: Maybe<Scalars["String"]["output"]>;
};

export enum DiscordEvent {
  MessageCreate = "MessageCreate",
  MessageDelete = "MessageDelete",
  MessageUpdate = "MessageUpdate",
  ThreadCreate = "ThreadCreate",
  ThreadDelete = "ThreadDelete",
  TypingStart = "TypingStart"
}

export type Message = {
  __typename?: "Message";
  author?: Maybe<Author>;
  content?: Maybe<Scalars["String"]["output"]>;
  createdAt?: Maybe<Scalars["String"]["output"]>;
  id?: Maybe<Scalars["ID"]["output"]>;
  isBot?: Maybe<Scalars["Boolean"]["output"]>;
  threadId?: Maybe<Scalars["ID"]["output"]>;
};

export type MessageDeleteEvent = {
  __typename?: "MessageDeleteEvent";
  messageId?: Maybe<Scalars["ID"]["output"]>;
  threadId?: Maybe<Scalars["ID"]["output"]>;
  type?: Maybe<DiscordEvent>;
};

export type MessageEvent = {
  __typename?: "MessageEvent";
  message?: Maybe<Message>;
  type?: Maybe<DiscordEvent>;
};

export type Mutation = {
  __typename?: "Mutation";
  deleteMessage?: Maybe<Scalars["Boolean"]["output"]>;
  sendMessage?: Maybe<Message>;
};

export type MutationDeleteMessageArgs = {
  messageId: Scalars["ID"]["input"];
  threadId: Scalars["ID"]["input"];
};

export type MutationSendMessageArgs = {
  content: Scalars["String"]["input"];
  threadId: Scalars["ID"]["input"];
};

export type Query = {
  __typename?: "Query";
  me?: Maybe<Author>;
  messages?: Maybe<Array<Message>>;
  threads?: Maybe<ThreadsPage>;
};

export type QueryMessagesArgs = {
  threadId: Scalars["ID"]["input"];
};

export type QueryThreadsArgs = {
  cursor?: InputMaybe<Scalars["String"]["input"]>;
};

export type Subscription = {
  __typename?: "Subscription";
  appEvent?: Maybe<AppEvent>;
  messages?: Maybe<Array<Message>>;
  threads?: Maybe<ThreadsPage>;
};

export type SubscriptionMessagesArgs = {
  threadId: Scalars["ID"]["input"];
};

export type SubscriptionThreadsArgs = {
  cursor?: InputMaybe<Scalars["String"]["input"]>;
};

export type Thread = {
  __typename?: "Thread";
  createdAt?: Maybe<Scalars["String"]["output"]>;
  id?: Maybe<Scalars["ID"]["output"]>;
  latestMessage?: Maybe<Message>;
  messageCount?: Maybe<Scalars["Int"]["output"]>;
  parentId?: Maybe<Scalars["String"]["output"]>;
  title?: Maybe<Scalars["String"]["output"]>;
};

export type ThreadCreateEvent = {
  __typename?: "ThreadCreateEvent";
  thread?: Maybe<Thread>;
  type?: Maybe<DiscordEvent>;
};

export type ThreadDeleteEvent = {
  __typename?: "ThreadDeleteEvent";
  threadId?: Maybe<Scalars["ID"]["output"]>;
  type?: Maybe<DiscordEvent>;
};

export type ThreadsPage = {
  __typename?: "ThreadsPage";
  nextCursor?: Maybe<Scalars["String"]["output"]>;
  threads?: Maybe<Array<Thread>>;
};

export type AuthorFieldsFragment = {
  __typename?: "Author";
  id?: string | null;
  username?: string | null;
  avatarUrl?: string | null;
};

export type MessageFieldsFragment = {
  __typename?: "Message";
  id?: string | null;
  threadId?: string | null;
  content?: string | null;
  createdAt?: string | null;
  isBot?: boolean | null;
  author?: ({ __typename?: "Author" } & AuthorFieldsFragment) | null;
};

export type ThreadFieldsFragment = {
  __typename?: "Thread";
  id?: string | null;
  title?: string | null;
  createdAt?: string | null;
  parentId?: string | null;
  messageCount?: number | null;
  latestMessage?: ({ __typename?: "Message" } & MessageFieldsFragment) | null;
};

export type DeleteMessageMutationVariables = Exact<{
  threadId: Scalars["ID"]["input"];
  messageId: Scalars["ID"]["input"];
}>;

export type DeleteMessageMutation = {
  __typename?: "Mutation";
  deleteMessage?: boolean | null;
};

export type SendMessageMutationVariables = Exact<{
  threadId: Scalars["ID"]["input"];
  content: Scalars["String"]["input"];
}>;

export type SendMessageMutation = {
  __typename?: "Mutation";
  sendMessage?: ({ __typename?: "Message" } & MessageFieldsFragment) | null;
};

export type MeQueryVariables = Exact<{ [key: string]: never }>;

export type MeQuery = {
  __typename?: "Query";
  me?: ({ __typename?: "Author" } & AuthorFieldsFragment) | null;
};

export type MessagesQueryVariables = Exact<{
  threadId: Scalars["ID"]["input"];
}>;

export type MessagesQuery = {
  __typename?: "Query";
  messages?: Array<{ __typename?: "Message" } & MessageFieldsFragment> | null;
};

export type ThreadsQueryVariables = Exact<{
  cursor?: InputMaybe<Scalars["String"]["input"]>;
}>;

export type ThreadsQuery = {
  __typename?: "Query";
  threads?: {
    __typename?: "ThreadsPage";
    nextCursor?: string | null;
    threads?: Array<{ __typename?: "Thread" } & ThreadFieldsFragment> | null;
  } | null;
};

export type AppEventSubscriptionVariables = Exact<{ [key: string]: never }>;

export type AppEventSubscription = {
  __typename?: "Subscription";
  appEvent?:
    | {
        __typename: "MessageDeleteEvent";
        type?: DiscordEvent | null;
        messageId?: string | null;
        threadId?: string | null;
      }
    | {
        __typename: "MessageEvent";
        type?: DiscordEvent | null;
        message?: ({ __typename?: "Message" } & MessageFieldsFragment) | null;
      }
    | {
        __typename: "ThreadCreateEvent";
        type?: DiscordEvent | null;
        thread?: ({ __typename?: "Thread" } & ThreadFieldsFragment) | null;
      }
    | {
        __typename: "ThreadDeleteEvent";
        type?: DiscordEvent | null;
        threadId?: string | null;
      }
    | null;
};

export const AuthorFieldsFragmentDoc = {
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "AuthorFields" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "username" } },
          { kind: "Field", name: { kind: "Name", value: "avatarUrl" } }
        ]
      },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Author" }
      }
    }
  ],
  kind: "Document"
} as unknown as DocumentNode<AuthorFieldsFragment, unknown>;
export const MessageFieldsFragmentDoc = {
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MessageFields" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "threadId" } },
          { kind: "Field", name: { kind: "Name", value: "content" } },
          { kind: "Field", name: { kind: "Name", value: "createdAt" } },
          { kind: "Field", name: { kind: "Name", value: "isBot" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "author" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "AuthorFields" }
                }
              ]
            }
          }
        ]
      },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Message" }
      }
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "AuthorFields" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "username" } },
          { kind: "Field", name: { kind: "Name", value: "avatarUrl" } }
        ]
      },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Author" }
      }
    }
  ],
  kind: "Document"
} as unknown as DocumentNode<MessageFieldsFragment, unknown>;
export const ThreadFieldsFragmentDoc = {
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "ThreadFields" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "title" } },
          { kind: "Field", name: { kind: "Name", value: "createdAt" } },
          { kind: "Field", name: { kind: "Name", value: "parentId" } },
          { kind: "Field", name: { kind: "Name", value: "messageCount" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "latestMessage" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MessageFields" }
                }
              ]
            }
          }
        ]
      },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Thread" }
      }
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "AuthorFields" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "username" } },
          { kind: "Field", name: { kind: "Name", value: "avatarUrl" } }
        ]
      },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Author" }
      }
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MessageFields" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "threadId" } },
          { kind: "Field", name: { kind: "Name", value: "content" } },
          { kind: "Field", name: { kind: "Name", value: "createdAt" } },
          { kind: "Field", name: { kind: "Name", value: "isBot" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "author" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "AuthorFields" }
                }
              ]
            }
          }
        ]
      },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Message" }
      }
    }
  ],
  kind: "Document"
} as unknown as DocumentNode<ThreadFieldsFragment, unknown>;
export const DeleteMessageDocument = {
  definitions: [
    {
      kind: "OperationDefinition",
      name: { kind: "Name", value: "DeleteMessage" },
      operation: "mutation",
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "threadId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "threadId" }
                }
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "messageId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "messageId" }
                }
              }
            ],
            kind: "Field",
            name: { kind: "Name", value: "deleteMessage" }
          }
        ]
      },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          type: {
            kind: "NonNullType",
            type: { kind: "NamedType", name: { kind: "Name", value: "ID" } }
          },
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "threadId" }
          }
        },
        {
          kind: "VariableDefinition",
          type: {
            kind: "NonNullType",
            type: { kind: "NamedType", name: { kind: "Name", value: "ID" } }
          },
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "messageId" }
          }
        }
      ]
    }
  ],
  kind: "Document"
} as unknown as DocumentNode<
  DeleteMessageMutation,
  DeleteMessageMutationVariables
>;
export const SendMessageDocument = {
  definitions: [
    {
      kind: "OperationDefinition",
      name: { kind: "Name", value: "SendMessage" },
      operation: "mutation",
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "threadId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "threadId" }
                }
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "content" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "content" }
                }
              }
            ],
            kind: "Field",
            name: { kind: "Name", value: "sendMessage" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MessageFields" }
                }
              ]
            }
          }
        ]
      },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          type: {
            kind: "NonNullType",
            type: { kind: "NamedType", name: { kind: "Name", value: "ID" } }
          },
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "threadId" }
          }
        },
        {
          kind: "VariableDefinition",
          type: {
            kind: "NonNullType",
            type: { kind: "NamedType", name: { kind: "Name", value: "String" } }
          },
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "content" }
          }
        }
      ]
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "AuthorFields" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "username" } },
          { kind: "Field", name: { kind: "Name", value: "avatarUrl" } }
        ]
      },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Author" }
      }
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MessageFields" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "threadId" } },
          { kind: "Field", name: { kind: "Name", value: "content" } },
          { kind: "Field", name: { kind: "Name", value: "createdAt" } },
          { kind: "Field", name: { kind: "Name", value: "isBot" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "author" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "AuthorFields" }
                }
              ]
            }
          }
        ]
      },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Message" }
      }
    }
  ],
  kind: "Document"
} as unknown as DocumentNode<SendMessageMutation, SendMessageMutationVariables>;
export const MeDocument = {
  definitions: [
    {
      kind: "OperationDefinition",
      name: { kind: "Name", value: "Me" },
      operation: "query",
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "me" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "AuthorFields" }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "AuthorFields" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "username" } },
          { kind: "Field", name: { kind: "Name", value: "avatarUrl" } }
        ]
      },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Author" }
      }
    }
  ],
  kind: "Document"
} as unknown as DocumentNode<MeQuery, MeQueryVariables>;
export const MessagesDocument = {
  definitions: [
    {
      kind: "OperationDefinition",
      name: { kind: "Name", value: "Messages" },
      operation: "query",
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "threadId" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "threadId" }
                }
              }
            ],
            kind: "Field",
            name: { kind: "Name", value: "messages" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MessageFields" }
                }
              ]
            }
          }
        ]
      },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          type: {
            kind: "NonNullType",
            type: { kind: "NamedType", name: { kind: "Name", value: "ID" } }
          },
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "threadId" }
          }
        }
      ]
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "AuthorFields" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "username" } },
          { kind: "Field", name: { kind: "Name", value: "avatarUrl" } }
        ]
      },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Author" }
      }
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MessageFields" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "threadId" } },
          { kind: "Field", name: { kind: "Name", value: "content" } },
          { kind: "Field", name: { kind: "Name", value: "createdAt" } },
          { kind: "Field", name: { kind: "Name", value: "isBot" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "author" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "AuthorFields" }
                }
              ]
            }
          }
        ]
      },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Message" }
      }
    }
  ],
  kind: "Document"
} as unknown as DocumentNode<MessagesQuery, MessagesQueryVariables>;
export const ThreadsDocument = {
  definitions: [
    {
      kind: "OperationDefinition",
      name: { kind: "Name", value: "Threads" },
      operation: "query",
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "cursor" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "cursor" }
                }
              }
            ],
            kind: "Field",
            name: { kind: "Name", value: "threads" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "nextCursor" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "threads" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "ThreadFields" }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "cursor" }
          }
        }
      ]
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "AuthorFields" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "username" } },
          { kind: "Field", name: { kind: "Name", value: "avatarUrl" } }
        ]
      },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Author" }
      }
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MessageFields" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "threadId" } },
          { kind: "Field", name: { kind: "Name", value: "content" } },
          { kind: "Field", name: { kind: "Name", value: "createdAt" } },
          { kind: "Field", name: { kind: "Name", value: "isBot" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "author" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "AuthorFields" }
                }
              ]
            }
          }
        ]
      },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Message" }
      }
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "ThreadFields" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "title" } },
          { kind: "Field", name: { kind: "Name", value: "createdAt" } },
          { kind: "Field", name: { kind: "Name", value: "parentId" } },
          { kind: "Field", name: { kind: "Name", value: "messageCount" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "latestMessage" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MessageFields" }
                }
              ]
            }
          }
        ]
      },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Thread" }
      }
    }
  ],
  kind: "Document"
} as unknown as DocumentNode<ThreadsQuery, ThreadsQueryVariables>;
export const AppEventDocument = {
  definitions: [
    {
      kind: "OperationDefinition",
      name: { kind: "Name", value: "AppEvent" },
      operation: "subscription",
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "appEvent" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "__typename" } },
                {
                  kind: "InlineFragment",
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "type" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "thread" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "FragmentSpread",
                              name: { kind: "Name", value: "ThreadFields" }
                            }
                          ]
                        }
                      }
                    ]
                  },
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "ThreadCreateEvent" }
                  }
                },
                {
                  kind: "InlineFragment",
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "type" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "threadId" }
                      }
                    ]
                  },
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "ThreadDeleteEvent" }
                  }
                },
                {
                  kind: "InlineFragment",
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "type" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "message" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "FragmentSpread",
                              name: { kind: "Name", value: "MessageFields" }
                            }
                          ]
                        }
                      }
                    ]
                  },
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "MessageEvent" }
                  }
                },
                {
                  kind: "InlineFragment",
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "type" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "messageId" }
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "threadId" }
                      }
                    ]
                  },
                  typeCondition: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "MessageDeleteEvent" }
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "AuthorFields" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "username" } },
          { kind: "Field", name: { kind: "Name", value: "avatarUrl" } }
        ]
      },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Author" }
      }
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MessageFields" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "threadId" } },
          { kind: "Field", name: { kind: "Name", value: "content" } },
          { kind: "Field", name: { kind: "Name", value: "createdAt" } },
          { kind: "Field", name: { kind: "Name", value: "isBot" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "author" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "AuthorFields" }
                }
              ]
            }
          }
        ]
      },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Message" }
      }
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "ThreadFields" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "title" } },
          { kind: "Field", name: { kind: "Name", value: "createdAt" } },
          { kind: "Field", name: { kind: "Name", value: "parentId" } },
          { kind: "Field", name: { kind: "Name", value: "messageCount" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "latestMessage" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MessageFields" }
                }
              ]
            }
          }
        ]
      },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Thread" }
      }
    }
  ],
  kind: "Document"
} as unknown as DocumentNode<
  AppEventSubscription,
  AppEventSubscriptionVariables
>;
