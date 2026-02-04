'use client';

import * as React from 'react';
import {
  Maximize,
  Mail,
  Layout,
  BadgeIcon,
  Check,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SurveyMode } from '@workbench/types';

interface SurveyModeSelectorProps {
  value: SurveyMode;
  onChange: (mode: SurveyMode) => void;
  className?: string;
}

interface ModeOption {
  value: SurveyMode;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MODE_OPTIONS: ModeOption[] = [
  {
    value: 'modal',
    label: 'Modal',
    description: 'Full-screen overlay that captures attention',
    icon: Maximize,
  },
  {
    value: 'invite',
    label: 'Invite',
    description: 'Invitation prompt before showing survey',
    icon: Mail,
  },
  {
    value: 'embedded',
    label: 'Embedded',
    description: 'Inline survey within page content',
    icon: Layout,
  },
  {
    value: 'badge',
    label: 'Badge',
    description: 'Floating button that opens survey on click',
    icon: BadgeIcon,
  },
];

export function SurveyModeSelector({
  value,
  onChange,
  className,
}: SurveyModeSelectorProps): React.ReactElement {
  return (
    <div className={cn('grid grid-cols-2 gap-3', className)}>
      {MODE_OPTIONS.map((option) => {
        const isSelected = value === option.value;
        const Icon = option.icon;

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={cn(
              'relative flex flex-col items-start gap-2 rounded-lg border-2 p-4 text-left transition-all',
              isSelected
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-muted-foreground/50 hover:bg-muted/50'
            )}
          >
            {isSelected && (
              <div className="absolute right-2 top-2">
                <Check className="h-4 w-4 text-primary" />
              </div>
            )}

            <div
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-lg',
                isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted'
              )}
            >
              <Icon className="h-5 w-5" />
            </div>

            <div>
              <div className="font-medium">{option.label}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {option.description}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

// Compact inline selector
interface SurveyModeTabsProps {
  value: SurveyMode;
  onChange: (mode: SurveyMode) => void;
  className?: string;
}

export function SurveyModeTabs({
  value,
  onChange,
  className,
}: SurveyModeTabsProps): React.ReactElement {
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
            className={cn(
              'flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors',
              isSelected
                ? 'bg-background shadow-sm font-medium'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Icon className="h-4 w-4" />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
