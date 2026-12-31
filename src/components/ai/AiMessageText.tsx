import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const pattern =
    /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|\bpackage(?:\s+id)?\s*[:#]?\s*(\d{1,5})\b)/gi;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    const pkgId = match[2];

    if (token.startsWith('**') && token.endsWith('**')) {
      const inner = token.slice(2, -2);
      parts.push(
        <strong key={`${keyPrefix}-b-${idx}`}>
          {renderInline(inner, `${keyPrefix}-bi-${idx}`)}
        </strong>,
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(<code key={`${keyPrefix}-c-${idx}`}>{token.slice(1, -1)}</code>);
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(<em key={`${keyPrefix}-i-${idx}`}>{token.slice(1, -1)}</em>);
    } else if (pkgId) {
      parts.push(
        <Link
          key={`${keyPrefix}-pkg-${idx}`}
          to={`/packages/${pkgId}`}
          className="ai-md-pkg-link"
        >
          {token}
        </Link>,
      );
    } else {
      parts.push(token);
    }

    lastIndex = pattern.lastIndex;
    idx += 1;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

interface AiMessageTextProps {
  text: string;
}

export function AiMessageText({ text }: AiMessageTextProps) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];

  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line) {
      i += 1;
      continue;
    }

    // Heading
    const headingMatch = /^#{1,4}\s+(.*)$/.exec(line);
    if (headingMatch) {
      blocks.push(
        <p key={`h-${i}`} className="ai-md-heading">
          {renderInline(headingMatch[1], `h-${i}`)}
        </p>,
      );
      i += 1;
      continue;
    }

    // Bullet list
    if (/^[-*•]\s+/.test(line)) {
      const items: ReactNode[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        const content = lines[i].trim().replace(/^[-*•]\s+/, '');
        items.push(<li key={`ul-li-${i}`}>{renderInline(content, `ul-${i}`)}</li>);
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="ai-md-list">
          {items}
        </ul>,
      );
      continue;
    }

    // Numbered list
    if (/^\d+[.)]\s+/.test(line)) {
      const items: ReactNode[] = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) {
        const content = lines[i].trim().replace(/^\d+[.)]\s+/, '');
        items.push(<li key={`ol-li-${i}`}>{renderInline(content, `ol-${i}`)}</li>);
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="ai-md-list">
          {items}
        </ol>,
      );
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^#{1,4}\s+/.test(lines[i].trim()) &&
      !/^[-*•]\s+/.test(lines[i].trim()) &&
      !/^\d+[.)]\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }

    blocks.push(
      <p key={`p-${i}`} className="ai-md-para">
        {paraLines.map((pLine, pIdx) => (
          <span key={`pl-${i}-${pIdx}`}>
            {pIdx > 0 && <br />}
            {renderInline(pLine, `p-${i}-${pIdx}`)}
          </span>
        ))}
      </p>,
    );
  }

  return <div className="ai-md">{blocks}</div>;
}
