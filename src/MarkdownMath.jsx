import { useMemo } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { normalizeMathMarkdown, remarkCitations, remarkSubscripts } from './markdownUtils';

const REHYPE_PLUGINS = [[rehypeKatex, { strict: 'ignore' }]];

export default function MarkdownMath({
  content,
  variant = 'chat',
  sources = [],
  onCitationClick,
  highlightedCitation,
}) {
  const isSource = variant === 'source';

  const normalized = useMemo(
    () => normalizeMathMarkdown(content, { cleanPdfArtifacts: isSource }),
    [content, isSource]
  );

  const remarkPlugins = useMemo(
    () =>
      isSource
        ? [remarkGfm, remarkMath, remarkSubscripts]
        : [remarkGfm, remarkMath, remarkCitations],
    [isSource]
  );

  const components = useMemo(
    () => ({
      a: ({ href, children }) => (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      ),
      'citation-badge': ({ 'data-citation': citationAttr }) => {
        const citationNumber = Number(citationAttr);
        const hasSource = sources?.some(
          (source, sourceIndex) => Number(source.citationIndex ?? sourceIndex + 1) === citationNumber
        );
        const isHighlighted = highlightedCitation === citationNumber;
        const label = `[${citationNumber}]`;

        return hasSource && onCitationClick ? (
          <button
            type="button"
            onClick={() => onCitationClick(sources, citationNumber)}
            aria-label={`Open source ${citationNumber}`}
            className={`mx-0.5 rounded px-1 font-semibold underline-offset-2 transition-colors hover:underline focus:outline-none focus:ring-2 focus:ring-amber-400 ${
              isHighlighted ? 'bg-yellow-200 text-amber-900' : 'bg-amber-100 text-amber-700'
            }`}
          >
            {label}
          </button>
        ) : (
          <span className="mx-0.5 rounded bg-amber-100 px-1 font-semibold text-amber-700">
            {label}
          </span>
        );
      },
      'source-subscript': ({ 'data-base': base, 'data-sub': sub }) => (
        <span>
          {base}
          <sub>{sub}</sub>
        </span>
      ),
    }),
    [sources, onCitationClick, highlightedCitation]
  );

  return (
    <div className={isSource ? 'doclens-markdown doclens-markdown-source' : 'doclens-markdown'}>
      <Markdown
        remarkPlugins={remarkPlugins}
        rehypePlugins={REHYPE_PLUGINS}
        components={components}
      >
        {normalized}
      </Markdown>
    </div>
  );
}
