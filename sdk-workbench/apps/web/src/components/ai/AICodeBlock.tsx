'use client';

import * as React from 'react';
import { Check, Copy, FileCode } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface AICodeBlockProps {
  code: string;
  language?: string;
  title?: string;
  onApply?: (code: string) => void;
  className?: string;
}

export function AICodeBlock({
  code,
  language = 'json',
  title,
  onApply,
  className,
}: AICodeBlockProps): React.ReactElement {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async (): Promise<void> => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn('rounded-lg border bg-muted/30 overflow-hidden', className)}>
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b bg-muted/50">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <FileCode className="h-3.5 w-3.5" />
          <span>{title || language}</span>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2"
            onClick={handleCopy}
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 mr-1" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3 mr-1" />
                Copy
              </>
            )}
          </Button>
          {onApply && (
            <Button
              size="sm"
              className="h-7 px-2"
              onClick={() => onApply(code)}
            >
              Apply
            </Button>
          )}
        </div>
      </div>

      {/* Code */}
      <pre className="p-3 overflow-x-auto text-sm">
        <code className={`language-${language}`}>
          {formatCode(code, language)}
        </code>
      </pre>
    </div>
  );
}

// Simple syntax highlighting for JSON
function formatCode(code: string, language: string): React.ReactNode {
  if (language !== 'json') {
    return code;
  }

  try {
    // Try to parse and pretty print JSON
    const parsed = JSON.parse(code);
    const formatted = JSON.stringify(parsed, null, 2);
    return highlightJson(formatted);
  } catch {
    // If not valid JSON, return as-is
    return code;
  }
}

function highlightJson(json: string): React.ReactNode {
  const lines = json.split('\n');

  return lines.map((line, index) => (
    <React.Fragment key={index}>
      {highlightJsonLine(line)}
      {index < lines.length - 1 && '\n'}
    </React.Fragment>
  ));
}

function highlightJsonLine(line: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  let remaining = line;
  let key = 0;

  // Match patterns: strings, numbers, booleans, null, punctuation
  const patterns = [
    { regex: /^(\s*)/, className: '' }, // whitespace
    { regex: /^("[^"]*"\s*):/, className: 'text-blue-500' }, // key
    { regex: /^"[^"]*"/, className: 'text-green-600' }, // string value
    { regex: /^-?\d+\.?\d*/, className: 'text-orange-500' }, // number
    { regex: /^(true|false)/, className: 'text-purple-500' }, // boolean
    { regex: /^null/, className: 'text-red-500' }, // null
    { regex: /^[{}\[\],:]/, className: 'text-muted-foreground' }, // punctuation
  ];

  while (remaining.length > 0) {
    let matched = false;

    for (const pattern of patterns) {
      const match = remaining.match(pattern.regex);
      if (match) {
        const text = match[0];
        if (pattern.className) {
          parts.push(
            <span key={key++} className={pattern.className}>
              {text}
            </span>
          );
        } else {
          parts.push(<React.Fragment key={key++}>{text}</React.Fragment>);
        }
        remaining = remaining.slice(text.length);
        matched = true;
        break;
      }
    }

    if (!matched) {
      // No pattern matched, add single character and continue
      parts.push(<React.Fragment key={key++}>{remaining[0]}</React.Fragment>);
      remaining = remaining.slice(1);
    }
  }

  return parts;
}

// Inline code for small snippets
interface AIInlineCodeProps {
  children: React.ReactNode;
  className?: string;
}

export function AIInlineCode({
  children,
  className,
}: AIInlineCodeProps): React.ReactElement {
  return (
    <code
      className={cn(
        'px-1.5 py-0.5 rounded bg-muted text-sm font-mono',
        className
      )}
    >
      {children}
    </code>
  );
}
