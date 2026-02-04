'use client';

import * as React from 'react';
import {
  User,
  Bot,
  Copy,
  Check,
  RefreshCw,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { AICodeBlock } from './AICodeBlock';
import type { AIMessage } from '@workbench/types';

interface AIChatMessageProps {
  message: AIMessage;
  onRetry?: () => void;
  onApplyCode?: (code: string) => void;
  onFeedback?: (messageId: string, positive: boolean) => void;
  isStreaming?: boolean;
  className?: string;
}

export function AIChatMessage({
  message,
  onRetry,
  onApplyCode,
  onFeedback,
  isStreaming = false,
  className,
}: AIChatMessageProps): React.ReactElement {
  const [copied, setCopied] = React.useState(false);
  const [feedback, setFeedback] = React.useState<'positive' | 'negative' | null>(null);

  const isUser = message.role === 'user';
  const isAssistant = message.role === 'assistant';

  const handleCopy = async (): Promise<void> => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFeedback = (positive: boolean): void => {
    setFeedback(positive ? 'positive' : 'negative');
    onFeedback?.(message.id, positive);
  };

  // Parse message content for code blocks
  const parsedContent = React.useMemo(() => {
    return parseMessageContent(message.content);
  }, [message.content]);

  return (
    <div
      className={cn(
        'flex gap-3 px-4 py-3',
        isUser ? 'bg-muted/30' : 'bg-background',
        className
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
          isUser ? 'bg-primary text-primary-foreground' : 'bg-muted'
        )}
      >
        {isUser ? (
          <User className="h-4 w-4" />
        ) : (
          <Bot className="h-4 w-4" />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 space-y-2">
        {/* Header */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">
            {isUser ? 'You' : 'AI Assistant'}
          </span>
          {message.timestamp && (
            <span className="text-xs text-muted-foreground">
              {formatTime(message.timestamp)}
            </span>
          )}
          {isStreaming && (
            <span className="text-xs text-muted-foreground animate-pulse">
              Thinking...
            </span>
          )}
        </div>

        {/* Message content */}
        <div className="prose prose-sm dark:prose-invert max-w-none">
          {parsedContent.map((part, index) => {
            if (part.type === 'text') {
              return (
                <p key={index} className="whitespace-pre-wrap text-sm">
                  {part.content}
                </p>
              );
            }
            if (part.type === 'code') {
              return (
                <AICodeBlock
                  key={index}
                  code={part.content}
                  language={part.language}
                  onApply={onApplyCode}
                  className="my-3"
                />
              );
            }
            return null;
          })}
        </div>

        {/* Context info */}
        {message.context && (
          <div className="flex flex-wrap gap-1 mt-2">
            {message.context.siteKey && (
              <span className="inline-flex items-center px-2 py-0.5 text-[10px] rounded-full bg-blue-500/10 text-blue-500">
                Site: {message.context.siteKey}
              </span>
            )}
            {message.context.storyId && (
              <span className="inline-flex items-center px-2 py-0.5 text-[10px] rounded-full bg-purple-500/10 text-purple-500">
                Story: {message.context.storyId}
              </span>
            )}
            {message.context.mode && (
              <span className="inline-flex items-center px-2 py-0.5 text-[10px] rounded-full bg-green-500/10 text-green-500">
                Mode: {message.context.mode}
              </span>
            )}
          </div>
        )}

        {/* Actions */}
        {isAssistant && !isStreaming && (
          <div className="flex items-center gap-1 mt-2">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={handleCopy}
            >
              {copied ? (
                <Check className="h-3 w-3 mr-1" />
              ) : (
                <Copy className="h-3 w-3 mr-1" />
              )}
              {copied ? 'Copied' : 'Copy'}
            </Button>

            {onRetry && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={onRetry}
              >
                <RefreshCw className="h-3 w-3 mr-1" />
                Retry
              </Button>
            )}

            <div className="ml-auto flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  'h-7 w-7',
                  feedback === 'positive' && 'text-green-500'
                )}
                onClick={() => handleFeedback(true)}
              >
                <ThumbsUp className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  'h-7 w-7',
                  feedback === 'negative' && 'text-red-500'
                )}
                onClick={() => handleFeedback(false)}
              >
                <ThumbsDown className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface ContentPart {
  type: 'text' | 'code';
  content: string;
  language?: string;
}

function parseMessageContent(content: string): ContentPart[] {
  const parts: ContentPart[] = [];
  const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;

  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    // Add text before code block
    if (match.index > lastIndex) {
      const text = content.slice(lastIndex, match.index).trim();
      if (text) {
        parts.push({ type: 'text', content: text });
      }
    }

    // Add code block
    parts.push({
      type: 'code',
      content: match[2].trim(),
      language: match[1] || 'text',
    });

    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < content.length) {
    const text = content.slice(lastIndex).trim();
    if (text) {
      parts.push({ type: 'text', content: text });
    }
  }

  // If no parts were found, treat entire content as text
  if (parts.length === 0) {
    parts.push({ type: 'text', content });
  }

  return parts;
}

function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Streaming dots indicator
export function AITypingIndicator(): React.ReactElement {
  return (
    <div className="flex gap-3 px-4 py-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
        <Bot className="h-4 w-4" />
      </div>
      <div className="flex items-center gap-1 py-2">
        <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: '0ms' }} />
        <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: '150ms' }} />
        <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  );
}
