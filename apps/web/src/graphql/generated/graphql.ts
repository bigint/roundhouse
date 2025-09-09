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

export enum Priority {
  High = "HIGH",
  Low = "LOW",
  Medium = "MEDIUM",
  Urgent = "URGENT"
}

export enum Status {
  Closed = "CLOSED",
  InProgress = "IN_PROGRESS",
  New = "NEW",
  Resolved = "RESOLVED",
  Triaged = "TRIAGED"
}

export enum Topic {
  Abuse = "ABUSE",
  Billing = "BILLING",
  BugBounty = "BUG_BOUNTY",
  Community = "COMMUNITY",
  Feedback = "FEEDBACK",
  Privacy = "PRIVACY",
  Questions = "QUESTIONS",
  Templates = "TEMPLATES"
}

export type CreateTicketMutationVariables = Exact<{
  name: Scalars["String"]["input"];
  email: Scalars["String"]["input"];
  title: Scalars["String"]["input"];
  issue: Scalars["String"]["input"];
}>;

export type CreateTicketMutation = {
  __typename?: "Mutation";
  createTicket?: boolean | null;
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
  status?: Status | null;
  priority?: Priority | null;
  topic?: Topic | null;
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
  sendMessage?: boolean | null;
};

export type SetThreadPriorityMutationVariables = Exact<{
  threadId: Scalars["ID"]["input"];
  priority: Priority;
}>;

export type SetThreadPriorityMutation = {
  __typename?: "Mutation";
  setThreadPriority?: ({ __typename?: "Thread" } & ThreadFieldsFragment) | null;
};

export type SetThreadStatusMutationVariables = Exact<{
  threadId: Scalars["ID"]["input"];
  status: Status;
}>;

export type SetThreadStatusMutation = {
  __typename?: "Mutation";
  setThreadStatus?: ({ __typename?: "Thread" } & ThreadFieldsFragment) | null;
};

export type SetThreadTopicMutationVariables = Exact<{
  threadId: Scalars["ID"]["input"];
  topic: Topic;
}>;

export type SetThreadTopicMutation = {
  __typename?: "Mutation";
  setThreadTopic?: ({ __typename?: "Thread" } & ThreadFieldsFragment) | null;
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
  query?: InputMaybe<Scalars["String"]["input"]>;
  status?: InputMaybe<Status>;
  priority?: InputMaybe<Priority>;
}>;

export type ThreadsQuery = {
  __typename?: "Query";
  threads?: {
    __typename?: "ThreadsPage";
    cursor?: string | null;
    items?: Array<{ __typename?: "Thread" } & ThreadFieldsFragment> | null;
  } | null;
};

export type ThreadsCountQueryVariables = Exact<{ [key: string]: never }>;

export type ThreadsCountQuery = {
  __typename?: "Query";
  threadsCount?: number | null;
};

export type AppEventSubscriptionVariables = Exact<{ [key: string]: never }>;

export type AppEventSubscription = {
  __typename?: "Subscription";
  appEvent?:
    | {
        __typename?: "MessageCreateEvent";
        message?: ({ __typename?: "Message" } & MessageFieldsFragment) | null;
      }
    | {
        __typename?: "MessageDeleteEvent";
        messageId?: string | null;
        threadId?: string | null;
      }
    | {
        __typename?: "MessageUpdateEvent";
        message?: ({ __typename?: "Message" } & MessageFieldsFragment) | null;
      }
    | {
        __typename?: "ThreadCreateEvent";
        thread?: ({ __typename?: "Thread" } & ThreadFieldsFragment) | null;
      }
    | { __typename?: "ThreadDeleteEvent"; threadId?: string | null }
    | {
        __typename?: "ThreadUpdateEvent";
        thread?: ({ __typename?: "Thread" } & ThreadFieldsFragment) | null;
      }
    | null;
};

export type SummarizeThreadSubscriptionVariables = Exact<{
  threadId: Scalars["ID"]["input"];
}>;

export type SummarizeThreadSubscription = {
  __typename?: "Subscription";
  summarizeThread?: string | null;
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
          { kind: "Field", name: { kind: "Name", value: "status" } },
          { kind: "Field", name: { kind: "Name", value: "priority" } },
          { kind: "Field", name: { kind: "Name", value: "topic" } },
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
export const CreateTicketDocument = {
  definitions: [
    {
      kind: "OperationDefinition",
      name: { kind: "Name", value: "CreateTicket" },
      operation: "mutation",
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "name" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "name" }
                }
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "email" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "email" }
                }
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "title" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "title" }
                }
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "issue" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "issue" }
                }
              }
            ],
            kind: "Field",
            name: { kind: "Name", value: "createTicket" }
          }
        ]
      },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          type: {
            kind: "NonNullType",
            type: { kind: "NamedType", name: { kind: "Name", value: "String" } }
          },
          variable: { kind: "Variable", name: { kind: "Name", value: "name" } }
        },
        {
          kind: "VariableDefinition",
          type: {
            kind: "NonNullType",
            type: { kind: "NamedType", name: { kind: "Name", value: "String" } }
          },
          variable: { kind: "Variable", name: { kind: "Name", value: "email" } }
        },
        {
          kind: "VariableDefinition",
          type: {
            kind: "NonNullType",
            type: { kind: "NamedType", name: { kind: "Name", value: "String" } }
          },
          variable: { kind: "Variable", name: { kind: "Name", value: "title" } }
        },
        {
          kind: "VariableDefinition",
          type: {
            kind: "NonNullType",
            type: { kind: "NamedType", name: { kind: "Name", value: "String" } }
          },
          variable: { kind: "Variable", name: { kind: "Name", value: "issue" } }
        }
      ]
    }
  ],
  kind: "Document"
} as unknown as DocumentNode<
  CreateTicketMutation,
  CreateTicketMutationVariables
>;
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
            name: { kind: "Name", value: "sendMessage" }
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
    }
  ],
  kind: "Document"
} as unknown as DocumentNode<SendMessageMutation, SendMessageMutationVariables>;
export const SetThreadPriorityDocument = {
  definitions: [
    {
      kind: "OperationDefinition",
      name: { kind: "Name", value: "SetThreadPriority" },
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
                name: { kind: "Name", value: "priority" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "priority" }
                }
              }
            ],
            kind: "Field",
            name: { kind: "Name", value: "setThreadPriority" },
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
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "Priority" }
            }
          },
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "priority" }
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
          { kind: "Field", name: { kind: "Name", value: "status" } },
          { kind: "Field", name: { kind: "Name", value: "priority" } },
          { kind: "Field", name: { kind: "Name", value: "topic" } },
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
  SetThreadPriorityMutation,
  SetThreadPriorityMutationVariables
>;
export const SetThreadStatusDocument = {
  definitions: [
    {
      kind: "OperationDefinition",
      name: { kind: "Name", value: "SetThreadStatus" },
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
                name: { kind: "Name", value: "status" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "status" }
                }
              }
            ],
            kind: "Field",
            name: { kind: "Name", value: "setThreadStatus" },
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
            type: { kind: "NamedType", name: { kind: "Name", value: "Status" } }
          },
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "status" }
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
          { kind: "Field", name: { kind: "Name", value: "status" } },
          { kind: "Field", name: { kind: "Name", value: "priority" } },
          { kind: "Field", name: { kind: "Name", value: "topic" } },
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
  SetThreadStatusMutation,
  SetThreadStatusMutationVariables
>;
export const SetThreadTopicDocument = {
  definitions: [
    {
      kind: "OperationDefinition",
      name: { kind: "Name", value: "SetThreadTopic" },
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
                name: { kind: "Name", value: "topic" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "topic" }
                }
              }
            ],
            kind: "Field",
            name: { kind: "Name", value: "setThreadTopic" },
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
            type: { kind: "NamedType", name: { kind: "Name", value: "Topic" } }
          },
          variable: { kind: "Variable", name: { kind: "Name", value: "topic" } }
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
          { kind: "Field", name: { kind: "Name", value: "status" } },
          { kind: "Field", name: { kind: "Name", value: "priority" } },
          { kind: "Field", name: { kind: "Name", value: "topic" } },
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
  SetThreadTopicMutation,
  SetThreadTopicMutationVariables
>;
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
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "query" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "query" }
                }
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "status" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "status" }
                }
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "priority" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "priority" }
                }
              }
            ],
            kind: "Field",
            name: { kind: "Name", value: "threads" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "items" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "ThreadFields" }
                      }
                    ]
                  }
                },
                { kind: "Field", name: { kind: "Name", value: "cursor" } }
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
        },
        {
          kind: "VariableDefinition",
          type: { kind: "NamedType", name: { kind: "Name", value: "String" } },
          variable: { kind: "Variable", name: { kind: "Name", value: "query" } }
        },
        {
          kind: "VariableDefinition",
          type: { kind: "NamedType", name: { kind: "Name", value: "Status" } },
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "status" }
          }
        },
        {
          kind: "VariableDefinition",
          type: {
            kind: "NamedType",
            name: { kind: "Name", value: "Priority" }
          },
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "priority" }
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
          { kind: "Field", name: { kind: "Name", value: "status" } },
          { kind: "Field", name: { kind: "Name", value: "priority" } },
          { kind: "Field", name: { kind: "Name", value: "topic" } },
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
export const ThreadsCountDocument = {
  definitions: [
    {
      kind: "OperationDefinition",
      name: { kind: "Name", value: "ThreadsCount" },
      operation: "query",
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "threadsCount" } }
        ]
      }
    }
  ],
  kind: "Document"
} as unknown as DocumentNode<ThreadsCountQuery, ThreadsCountQueryVariables>;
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
                {
                  kind: "InlineFragment",
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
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
                    name: { kind: "Name", value: "ThreadUpdateEvent" }
                  }
                },
                {
                  kind: "InlineFragment",
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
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
                    name: { kind: "Name", value: "MessageCreateEvent" }
                  }
                },
                {
                  kind: "InlineFragment",
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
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
                    name: { kind: "Name", value: "MessageUpdateEvent" }
                  }
                },
                {
                  kind: "InlineFragment",
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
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
          { kind: "Field", name: { kind: "Name", value: "status" } },
          { kind: "Field", name: { kind: "Name", value: "priority" } },
          { kind: "Field", name: { kind: "Name", value: "topic" } },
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
export const SummarizeThreadDocument = {
  definitions: [
    {
      kind: "OperationDefinition",
      name: { kind: "Name", value: "SummarizeThread" },
      operation: "subscription",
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
            name: { kind: "Name", value: "summarizeThread" }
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
    }
  ],
  kind: "Document"
} as unknown as DocumentNode<
  SummarizeThreadSubscription,
  SummarizeThreadSubscriptionVariables
>;
