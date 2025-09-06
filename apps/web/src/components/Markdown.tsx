import type { ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";
import { cn } from "@/utils";

const ZWSP = "\u200B";
const safeCodeText = (value: string) =>
  value.replace(/\|\|/g, `|${ZWSP}|`).replace(/<([@#])/g, `<${ZWSP}$1`);

const SIMPLE_TAG_CLASSES: Record<string, string> = {
  li: "my-1 text-sm",
  ol: "my-1 list-decimal pl-5 text-sm",
  p: "m-0 text-sm",
  ul: "my-1 list-disc pl-5 text-sm"
};

const components: Components = {
  a: ({ href, children }) => (
    <a
      className="text-blue-600 hover:underline"
      href={href}
      rel="noreferrer noopener nofollow"
      target="_blank"
    >
      {children}
    </a>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-gray-300 border-l-2 pl-3 text-gray-600 text-sm">
      {children}
    </blockquote>
  ),
  code: (props) => {
    const { children, className } = props as {
      children?: ReactNode;
      className?: string;
    };
    const content = safeCodeText(String(children ?? ""));
    const isBlock = Boolean(className?.includes("language-"));
    return (
      <code
        className={cn(
          "font-mono text-[12px]",
          isBlock ? "whitespace-pre-wrap" : "rounded bg-gray-100 px-1.5 py-px",
          className
        )}
      >
        {content}
      </code>
    );
  },
  li: ({ children }) => <li className={SIMPLE_TAG_CLASSES.li}>{children}</li>,
  ol: ({ children }) => <ol className={SIMPLE_TAG_CLASSES.ol}>{children}</ol>,
  p: ({ children }) => <p className={SIMPLE_TAG_CLASSES.p}>{children}</p>,
  pre: ({ children }) => (
    <pre className="my-2 max-w-full overflow-x-auto rounded bg-gray-900 p-3 text-white">
      {children}
    </pre>
  ),
  ul: ({ children }) => <ul className={SIMPLE_TAG_CLASSES.ul}>{children}</ul>
};

type MarkdownProps = {
  text: string;
};

const Markdown = ({ text }: MarkdownProps) => {
  return (
    <span>
      <ReactMarkdown
        components={components}
        remarkPlugins={[remarkGfm, remarkBreaks]}
      >
        {text}
      </ReactMarkdown>
    </span>
  );
};

export default Markdown;
