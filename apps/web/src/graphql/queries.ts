import { gql } from "@apollo/client";

export const GET_THREADS = gql`
  query GetThreads($cursor: String) {
    threads(cursor: $cursor) {
      nextCursor
      threads {
        id
        title
        createdAt
        parentId
        messageCount
        latestMessage {
          id
          content
          createdAt
          isBot
          threadId
          author { id username avatarUrl }
        }
      }
    }
  }
`;

export const GET_MESSAGES = gql`
  query GetMessages($threadId: ID!) {
    messages(threadId: $threadId) {
      id
      threadId
      content
      createdAt
      isBot
      author { id username avatarUrl }
    }
  }
`;

export const SEND_MESSAGE = gql`
  mutation SendMessage($threadId: ID!, $content: String!) {
    sendMessage(threadId: $threadId, content: $content) {
      id
      threadId
      content
      createdAt
      isBot
      author { id username avatarUrl }
    }
  }
`;

export const DELETE_MESSAGE = gql`
  mutation DeleteMessage($threadId: ID!, $messageId: ID!) {
    deleteMessage(threadId: $threadId, messageId: $messageId)
  }
`;

export const APP_EVENT = gql`
  subscription AppEvent {
    appEvent {
      __typename
      ... on ThreadCreateEvent {
        type
        thread { id title createdAt parentId messageCount latestMessage { id content createdAt isBot threadId author { id username avatarUrl } } }
      }
      ... on ThreadDeleteEvent {
        type
        threadId
      }
      ... on MessageEvent {
        type
        message { id threadId content createdAt isBot author { id username avatarUrl } }
      }
      ... on MessageDeleteEvent {
        type
        messageId
        threadId
      }
      ... on TypingEvent {
        type
        typing { threadId expiresInMs user { id username avatarUrl } }
      }
    }
  }
`;
