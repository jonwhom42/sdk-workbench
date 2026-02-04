'use client';

import * as React from 'react';
import {
  Globe,
  FileCode,
  GitBranch,
  X,
  Link,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import type { AIContext } from '@workbench/types';

interface AIContextBadgeProps {
  context: AIContext;
  onRemove?: (key: keyof AIContext) => void;
  className?: string;
}

export function AIContextBadge({
  context,
  onRemove,
  className,
}: AIContextBadgeProps): React.ReactElement {
  const hasContext = context.siteKey || context.storyId || context.container;

  if (!hasContext) {
    return (
      <div className={cn('text-xs text-muted-foreground', className)}>
        No context attached
      </div>
    );
  }

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <span className="text-xs text-muted-foreground">Context:</span>

      {context.siteKey && (
        <ContextChip
          icon={Globe}
          label={`Site: ${context.siteKey}`}
          color="blue"
          onRemove={onRemove ? () => onRemove('siteKey') : undefined}
        />
      )}

      {context.container && (
        <ContextChip
          icon={GitBranch}
          label={`Container: ${context.container}`}
          color="purple"
          onRemove={onRemove ? () => onRemove('container') : undefined}
        />
      )}

      {context.storyId && (
        <ContextChip
          icon={FileCode}
          label={`Story: ${context.storyId}`}
          color="green"
          onRemove={onRemove ? () => onRemove('storyId') : undefined}
        />
      )}

      {context.url && (
        <ContextChip
          icon={Link}
          label={truncateUrl(context.url)}
          color="orange"
          onRemove={onRemove ? () => onRemove('url') : undefined}
        />
      )}
    </div>
  );
}

interface ContextChipProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  color: 'blue' | 'purple' | 'green' | 'orange';
  onRemove?: () => void;
}

const colorClasses = {
  blue: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  purple: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
  green: 'bg-green-500/10 text-green-600 border-green-500/20',
  orange: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
};

function ContextChip({
  icon: Icon,
  label,
  color,
  onRemove,
}: ContextChipProps): React.ReactElement {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full border',
        colorClasses[color]
      )}
    >
      <Icon className="h-3 w-3" />
      <span className="max-w-[150px] truncate">{label}</span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="ml-0.5 hover:bg-black/10 rounded-full p-0.5"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </span>
  );
}

function truncateUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname;
    if (path.length > 30) {
      return `${parsed.hostname}${path.slice(0, 27)}...`;
    }
    return `${parsed.hostname}${path}`;
  } catch {
    return url.slice(0, 30) + (url.length > 30 ? '...' : '');
  }
}

// Compact inline display
interface AIContextInlineProps {
  context: AIContext;
  className?: string;
}

export function AIContextInline({
  context,
  className,
}: AIContextInlineProps): React.ReactElement {
  const parts: string[] = [];

  if (context.siteKey) parts.push(context.siteKey);
  if (context.container) parts.push(context.container);
  if (context.storyId) parts.push(context.storyId);

  if (parts.length === 0) {
    return <span className={cn('text-xs text-muted-foreground', className)}>No context</span>;
  }

  return (
    <span className={cn('text-xs text-muted-foreground', className)}>
      {parts.join(' / ')}
    </span>
  );
}

// Button to attach current context
interface AttachContextButtonProps {
  currentContext: AIContext;
  onAttach: (context: AIContext) => void;
  className?: string;
}

export function AttachContextButton({
  currentContext,
  onAttach,
  className,
}: AttachContextButtonProps): React.ReactElement {
  const hasContext = currentContext.siteKey || currentContext.storyId;

  return (
    <Button
      variant="outline"
      size="sm"
      className={cn('h-7 text-xs', className)}
      onClick={() => onAttach(currentContext)}
      disabled={!hasContext}
    >
      <Link className="h-3 w-3 mr-1" />
      Attach Context
    </Button>
  );
}
