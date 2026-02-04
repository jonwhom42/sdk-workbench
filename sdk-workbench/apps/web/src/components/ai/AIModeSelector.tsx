'use client';

import * as React from 'react';
import {
  BookOpen,
  Settings,
  Bug,
  Check,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AIMode } from '@workbench/types';

interface AIModeSelectorProps {
  value: AIMode;
  onChange: (mode: AIMode) => void;
  className?: string;
}

interface ModeOption {
  value: AIMode;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MODE_OPTIONS: ModeOption[] = [
  {
    value: 'docs',
    label: 'Docs',
    description: 'Ask questions about SDK documentation',
    icon: BookOpen,
  },
  {
    value: 'config',
    label: 'Config',
    description: 'Generate stories and configurations',
    icon: Settings,
  },
  {
    value: 'debug',
    label: 'Debug',
    description: 'Analyze and fix failing stories',
    icon: Bug,
  },
];

export function AIModeSelector({
  value,
  onChange,
  className,
}: AIModeSelectorProps): React.ReactElement {
  return (
    <div className={cn('grid grid-cols-3 gap-2', className)}>
      {MODE_OPTIONS.map((option) => {
        const isSelected = value === option.value;
        const Icon = option.icon;

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={cn(
              'relative flex flex-col items-center gap-1.5 rounded-lg border p-3 text-center transition-all',
              isSelected
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-muted-foreground/50 hover:bg-muted/50'
            )}
          >
            {isSelected && (
              <div className="absolute right-1.5 top-1.5">
                <Check className="h-3 w-3 text-primary" />
              </div>
            )}

            <div
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-md',
                isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted'
              )}
            >
              <Icon className="h-4 w-4" />
            </div>

            <div>
              <div className="text-sm font-medium">{option.label}</div>
              <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2">
                {option.description}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

// Compact inline tabs version
interface AIModeTabsProps {
  value: AIMode;
  onChange: (mode: AIMode) => void;
  className?: string;
}

export function AIModeTabs({
  value,
  onChange,
  className,
}: AIModeTabsProps): React.ReactElement {
  return (
    <div className={cn('flex border rounded-lg p-1 bg-muted/30', className)}>
      {MODE_OPTIONS.map((option) => {
        const isSelected = value === option.value;
        const Icon = option.icon;

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            title={option.description}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors',
              isSelected
                ? 'bg-background shadow-sm font-medium'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
