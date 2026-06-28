'use client';

import type { Components } from 'react-markdown';
import ReactMarkdown from 'react-markdown';

const components: Components = {
  p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
  ul: ({ children }) => <ul className="mb-0 list-disc space-y-2 pl-4">{children}</ul>,
  ol: ({ children }) => <ol className="mb-0 list-decimal space-y-2 pl-4">{children}</ol>,
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold text-primary">{children}</strong>
  )
};

type TInsightRichTextProps = {
  content: string;
  className?: string;
};

/** Renders model copy as Markdown (bold, lists). Avoids raw HTML for XSS safety. */
const InsightRichText = ({ content, className }: TInsightRichTextProps) => {
  if (!content.trim()) return <span className={className}>—</span>;
  return (
    <div className={className}>
      <ReactMarkdown components={components}>{content}</ReactMarkdown>
    </div>
  );
};

export { InsightRichText };
