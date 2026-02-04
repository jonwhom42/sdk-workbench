'use client';

import * as React from 'react';
import {
  ChevronDown,
  ChevronRight,
  GripVertical,
  Trash2,
  Copy,
  Plus,
  Link,
  MousePointer,
  Monitor,
  Globe,
  Eye,
  Clock,
  Hash,
  Cookie,
  Percent,
  MessageSquare,
  Calendar,
  Timer,
  Play,
  Mail,
  Layout,
  Badge as BadgeIcon,
  Video,
  Code,
  Send,
  Zap,
  GitBranch,
  CircleDot,
  CircleSlash,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import type { StoryStep } from '@workbench/types';

interface StepEditorProps {
  step: StoryStep;
  index: number;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  onChange?: (step: StoryStep) => void;
  onDelete?: () => void;
  onDuplicate?: () => void;
  onAddAfter?: () => void;
  className?: string;
  readOnly?: boolean;
  isDragging?: boolean;
}

export function StepEditor({
  step,
  index,
  isExpanded = false,
  onToggleExpand,
  onChange,
  onDelete,
  onDuplicate,
  onAddAfter,
  className,
  readOnly = false,
  isDragging = false,
}: StepEditorProps): React.ReactElement {
  const stepInfo = getStepInfo(step);

  return (
    <div
      className={cn(
        'rounded-lg border bg-card transition-all',
        isDragging && 'shadow-lg ring-2 ring-primary',
        className
      )}
    >
      <Collapsible open={isExpanded} onOpenChange={onToggleExpand}>
        <div className="flex items-center gap-2 p-3">
          {/* Drag handle */}
          {!readOnly && (
            <div className="cursor-grab text-muted-foreground hover:text-foreground">
              <GripVertical className="h-4 w-4" />
            </div>
          )}

          {/* Index */}
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
            {index + 1}
          </div>

          {/* Step icon and info */}
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              className="flex-1 justify-start gap-2 p-0 h-auto font-normal hover:bg-transparent"
            >
              <div
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-md',
                  stepInfo.bgColor
                )}
              >
                <stepInfo.icon className={cn('h-4 w-4', stepInfo.iconColor)} />
              </div>
              <div className="min-w-0 text-left">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{stepInfo.label}</span>
                  <Badge variant="outline" className="text-xs">
                    {stepInfo.category}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground truncate">
                  {stepInfo.summary}
                </p>
              </div>
            </Button>
          </CollapsibleTrigger>

          {/* Expand/collapse icon */}
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>
          </CollapsibleTrigger>

          {/* Actions */}
          {!readOnly && (
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={onAddAfter}
              >
                <Plus className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={onDuplicate}
              >
                <Copy className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive hover:text-destructive"
                onClick={onDelete}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

        <CollapsibleContent>
          <div className="border-t px-3 py-4">
            <StepDetails step={step} readOnly={readOnly} onChange={onChange} />
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

// Step details component for the expanded view
interface StepDetailsProps {
  step: StoryStep;
  readOnly: boolean;
  onChange?: (step: StoryStep) => void;
}

function StepDetails({ step, readOnly }: StepDetailsProps): React.ReactElement {
  // For now, display a read-only view of step configuration
  // Full editing forms would be implemented per step type
  return (
    <div className="space-y-3">
      <div className="grid gap-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Type</span>
          <span className="font-mono">{step.type}</span>
        </div>

        {/* Show step-specific properties */}
        {Object.entries(step)
          .filter(([key]) => key !== 'type')
          .map(([key, value]) => (
            <div key={key} className="flex justify-between gap-4">
              <span className="text-muted-foreground">{key}</span>
              <span className="font-mono text-right truncate max-w-[200px]">
                {formatValue(value)}
              </span>
            </div>
          ))}
      </div>

      {!readOnly && (
        <p className="text-xs text-muted-foreground text-center pt-2 border-t">
          Full step editing coming soon
        </p>
      )}
    </div>
  );
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') return String(value);
  if (typeof value === 'string') return `"${value}"`;
  if (Array.isArray(value)) return `[${value.length} items]`;
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

// Get step metadata for display
interface StepInfo {
  label: string;
  category: 'condition' | 'action' | 'utility';
  icon: React.ComponentType<{ className?: string }>;
  bgColor: string;
  iconColor: string;
  summary: string;
}

function getStepInfo(step: StoryStep): StepInfo {
  const conditionBase = {
    category: 'condition' as const,
    bgColor: 'bg-blue-500/10',
    iconColor: 'text-blue-500',
  };

  const actionBase = {
    category: 'action' as const,
    bgColor: 'bg-green-500/10',
    iconColor: 'text-green-500',
  };

  const utilityBase = {
    category: 'utility' as const,
    bgColor: 'bg-purple-500/10',
    iconColor: 'text-purple-500',
  };

  switch (step.type) {
    // Conditions
    case 'checkUrl':
      return {
        ...conditionBase,
        label: 'Check URL',
        icon: Link,
        summary: `URL ${step.comparator} "${step.value}"`,
      };
    case 'checkSelector':
      return {
        ...conditionBase,
        label: 'Check Selector',
        icon: MousePointer,
        summary: `${step.value} ${step.comparator}`,
      };
    case 'checkDevice':
      return {
        ...conditionBase,
        label: 'Check Device',
        icon: Monitor,
        summary: `Device ${step.comparator} ${Array.isArray(step.value) ? step.value.join(', ') : step.value}`,
      };
    case 'checkBrowser':
      return {
        ...conditionBase,
        label: 'Check Browser',
        icon: Globe,
        summary: `Browser ${step.comparator} ${Array.isArray(step.value) ? step.value.join(', ') : step.value}`,
      };
    case 'checkPageViews':
      return {
        ...conditionBase,
        label: 'Check Page Views',
        icon: Eye,
        summary: `Page views ${step.comparator} ${step.value}`,
      };
    case 'checkPageTime':
      return {
        ...conditionBase,
        label: 'Check Page Time',
        icon: Timer,
        summary: `Time on page ${step.comparator} ${step.value}ms`,
      };
    case 'checkProperty':
      return {
        ...conditionBase,
        label: 'Check Property',
        icon: Hash,
        summary: `${step.property} ${step.comparator} ${formatValue(step.value)}`,
      };
    case 'checkCookie':
      return {
        ...conditionBase,
        label: 'Check Cookie',
        icon: Cookie,
        summary: `Cookie "${step.cookie}" ${step.comparator}`,
      };
    case 'samplingRate':
      return {
        ...conditionBase,
        label: 'Sampling Rate',
        icon: Percent,
        summary: `${step.value}% of visitors`,
      };
    case 'surveyShown':
      return {
        ...conditionBase,
        label: 'Survey Shown',
        icon: MessageSquare,
        summary: `Survey ${step.comparator === 'is' ? '' : 'not '}shown${step.surveyId ? ` (${step.surveyId})` : ''}`,
      };
    case 'checkDate':
      return {
        ...conditionBase,
        label: 'Check Date',
        icon: Calendar,
        summary: `Date ${step.comparator} ${Array.isArray(step.value) ? step.value.join(' - ') : step.value}`,
      };
    case 'checkTime':
      return {
        ...conditionBase,
        label: 'Check Time',
        icon: Clock,
        summary: `Time between ${step.value[0]} - ${step.value[1]}`,
      };

    // Actions
    case 'showModalSurvey':
      return {
        ...actionBase,
        label: 'Show Modal Survey',
        icon: Play,
        summary: `Survey: ${step.surveyId}`,
      };
    case 'showInvite':
      return {
        ...actionBase,
        label: 'Show Invite',
        icon: Mail,
        summary: `Survey: ${step.surveyId}`,
      };
    case 'embedSurvey':
      return {
        ...actionBase,
        label: 'Embed Survey',
        icon: Layout,
        summary: `Survey: ${step.surveyId} in ${step.selector}`,
      };
    case 'showBadge':
      return {
        ...actionBase,
        label: 'Show Badge',
        icon: BadgeIcon,
        summary: `Survey: ${step.surveyId}`,
      };
    case 'startSessionRecording':
      return {
        ...actionBase,
        label: 'Start Recording',
        icon: Video,
        summary: 'Begin session recording',
      };
    case 'setCookie':
      return {
        ...actionBase,
        label: 'Set Cookie',
        icon: Cookie,
        summary: `${step.name} = "${step.value}"`,
      };
    case 'setProperty':
      return {
        ...actionBase,
        label: 'Set Property',
        icon: Hash,
        summary: `${step.name} = ${formatValue(step.value)}`,
      };
    case 'triggerEvent':
      return {
        ...actionBase,
        label: 'Trigger Event',
        icon: Send,
        summary: `Event: ${step.event}`,
      };
    case 'executeCode':
      return {
        ...actionBase,
        label: 'Execute Code',
        icon: Code,
        summary: `${step.code.slice(0, 30)}...`,
      };

    // Utilities
    case 'wait':
      return {
        ...utilityBase,
        label: 'Wait',
        icon: Clock,
        summary: `Wait ${step.value}ms`,
      };
    case 'demand':
      return {
        ...utilityBase,
        label: 'Demand',
        icon: Zap,
        summary: `Wait for: ${step.event}`,
      };
    case 'any':
      return {
        ...utilityBase,
        label: 'Any (OR)',
        icon: GitBranch,
        summary: `${step.steps.length} steps (any must pass)`,
      };
    case 'all':
      return {
        ...utilityBase,
        label: 'All (AND)',
        icon: CircleDot,
        summary: `${step.steps.length} steps (all must pass)`,
      };
    case 'not':
      return {
        ...utilityBase,
        label: 'Not',
        icon: CircleSlash,
        summary: 'Invert result',
      };

    default:
      return {
        category: 'utility',
        label: 'Unknown Step',
        icon: Code,
        bgColor: 'bg-gray-500/10',
        iconColor: 'text-gray-500',
        summary: 'Unknown step type',
      };
  }
}

// Export step info helper for use in other components
export { getStepInfo };
export type { StepInfo };
