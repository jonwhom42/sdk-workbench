'use client';

import * as React from 'react';
import {
  Sparkles,
  FileQuestion,
  Wrench,
  Code,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AIMode } from '@workbench/types';

interface QuickAction {
  id: string;
  label: string;
  prompt: string;
  icon: React.ComponentType<{ className?: string }>;
  mode: AIMode;
}

const QUICK_ACTIONS: QuickAction[] = [
  // Docs mode actions
  {
    id: 'docs-story-basics',
    label: 'What is a Story?',
    prompt: 'Explain what a Story is in the SDK and how it works.',
    icon: FileQuestion,
    mode: 'docs',
  },
  {
    id: 'docs-conditions',
    label: 'Available Conditions',
    prompt: 'List all available condition step types and explain what each does.',
    icon: Lightbulb,
    mode: 'docs',
  },
  {
    id: 'docs-cpps',
    label: 'How CPPs Work',
    prompt: 'Explain Custom Page Properties (CPPs) and how to use them.',
    icon: Code,
    mode: 'docs',
  },

  // Config mode actions
  {
    id: 'config-modal-survey',
    label: 'Create Modal Survey',
    prompt: 'Create a story that shows a modal survey after 30 seconds on the homepage.',
    icon: Sparkles,
    mode: 'config',
  },
  {
    id: 'config-exit-intent',
    label: 'Exit Intent Survey',
    prompt: 'Create a story that shows an invite when the user moves to exit the page.',
    icon: Sparkles,
    mode: 'config',
  },
  {
    id: 'config-mobile-only',
    label: 'Mobile-Only Survey',
    prompt: 'Create a story that only shows a survey on mobile devices.',
    icon: Sparkles,
    mode: 'config',
  },

  // Debug mode actions
  {
    id: 'debug-why-not-showing',
    label: 'Why Not Showing?',
    prompt: 'Analyze why my survey is not showing and identify which conditions are failing.',
    icon: AlertTriangle,
    mode: 'debug',
  },
  {
    id: 'debug-fix-conditions',
    label: 'Fix Failing Conditions',
    prompt: 'Review the failing conditions in my story and suggest fixes.',
    icon: Wrench,
    mode: 'debug',
  },
  {
    id: 'debug-optimize',
    label: 'Optimize Story',
    prompt: 'Analyze my current story and suggest optimizations for better performance.',
    icon: Lightbulb,
    mode: 'debug',
  },
];

interface AIQuickActionsProps {
  mode: AIMode;
  onSelect: (prompt: string) => void;
  className?: string;
}

export function AIQuickActions({
  mode,
  onSelect,
  className,
}: AIQuickActionsProps): React.ReactElement {
  const filteredActions = QUICK_ACTIONS.filter((action) => action.mode === mode);

  return (
    <div className={cn('space-y-2', className)}>
      <p className="text-xs text-muted-foreground px-1">Quick Actions</p>
      <div className="flex flex-wrap gap-2">
        {filteredActions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.id}
              type="button"
              onClick={() => onSelect(action.prompt)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-full border border-border bg-background hover:bg-muted/50 transition-colors"
            >
              <Icon className="h-3 w-3" />
              {action.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Vertical list version for sidebar
interface AIQuickActionsListProps {
  mode: AIMode;
  onSelect: (prompt: string) => void;
  className?: string;
}

export function AIQuickActionsList({
  mode,
  onSelect,
  className,
}: AIQuickActionsListProps): React.ReactElement {
  const filteredActions = QUICK_ACTIONS.filter((action) => action.mode === mode);

  return (
    <div className={cn('space-y-1', className)}>
      <p className="text-xs text-muted-foreground font-medium mb-2">Suggestions</p>
      {filteredActions.map((action) => {
        const Icon = action.icon;
        return (
          <button
            key={action.id}
            type="button"
            onClick={() => onSelect(action.prompt)}
            className="flex items-center gap-2 w-full px-2 py-2 text-sm text-left rounded-md hover:bg-muted/50 transition-colors"
          >
            <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
            <span className="truncate">{action.label}</span>
          </button>
        );
      })}
    </div>
  );
}
