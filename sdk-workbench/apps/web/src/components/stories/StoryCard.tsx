'use client';

import * as React from 'react';
import {
  Play,
  Pause,
  MoreVertical,
  Edit,
  Trash2,
  Copy,
  Eye,
  Clock,
  Tag,
  Layers,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { Story, StoryStep } from '@workbench/types';

interface StoryCardProps {
  story: Story;
  isSelected?: boolean;
  onSelect?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onDuplicate?: () => void;
  onToggleEnabled?: () => void;
  onPreview?: () => void;
  className?: string;
  readOnly?: boolean;
}

export function StoryCard({
  story,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
  onDuplicate,
  onToggleEnabled,
  onPreview,
  className,
  readOnly = false,
}: StoryCardProps): React.ReactElement {
  const stepCounts = React.useMemo(() => countStepTypes(story.steps), [story.steps]);

  return (
    <Card
      className={cn(
        'cursor-pointer transition-all hover:shadow-md',
        isSelected && 'ring-2 ring-primary',
        !story.enabled && 'opacity-60',
        className
      )}
      onClick={onSelect}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleEnabled?.();
                  }}
                  disabled={readOnly}
                >
                  {story.enabled ? (
                    <Play className="h-4 w-4 text-green-500" />
                  ) : (
                    <Pause className="h-4 w-4 text-muted-foreground" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {story.enabled ? 'Enabled' : 'Disabled'}
              </TooltipContent>
            </Tooltip>
            <div className="min-w-0">
              <CardTitle className="text-base truncate">{story.name}</CardTitle>
              {story.description && (
                <CardDescription className="truncate">
                  {story.description}
                </CardDescription>
              )}
            </div>
          </div>

          {!readOnly && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onPreview}>
                  <Eye className="mr-2 h-4 w-4" />
                  Preview
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onEdit}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onDuplicate}>
                  <Copy className="mr-2 h-4 w-4" />
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={onDelete}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </CardHeader>

      <CardContent className="pt-2">
        <div className="flex flex-wrap gap-2 mb-3">
          {story.tags?.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              <Tag className="mr-1 h-3 w-3" />
              {tag}
            </Badge>
          ))}
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Layers className="h-4 w-4" />
            <span>{story.steps.length} steps</span>
          </div>

          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{formatRepeatConfig(story.repeatAfter)}</span>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1">
          {stepCounts.conditions > 0 && (
            <Badge variant="outline" className="text-xs">
              {stepCounts.conditions} condition{stepCounts.conditions !== 1 ? 's' : ''}
            </Badge>
          )}
          {stepCounts.actions > 0 && (
            <Badge variant="outline" className="text-xs bg-primary/5">
              {stepCounts.actions} action{stepCounts.actions !== 1 ? 's' : ''}
            </Badge>
          )}
          {stepCounts.utilities > 0 && (
            <Badge variant="outline" className="text-xs">
              {stepCounts.utilities} utilit{stepCounts.utilities !== 1 ? 'ies' : 'y'}
            </Badge>
          )}
        </div>

        {story._sandbox && (
          <Badge variant="secondary" className="mt-3 text-xs">
            Sandbox
          </Badge>
        )}
      </CardContent>
    </Card>
  );
}

// Helper functions

function countStepTypes(steps: StoryStep[]): {
  conditions: number;
  actions: number;
  utilities: number;
} {
  const conditionTypes = [
    'checkUrl',
    'checkSelector',
    'checkDevice',
    'checkBrowser',
    'checkPageViews',
    'checkPageTime',
    'checkProperty',
    'checkCookie',
    'samplingRate',
    'surveyShown',
    'checkDate',
    'checkTime',
  ];

  const actionTypes = [
    'showModalSurvey',
    'showInvite',
    'embedSurvey',
    'showBadge',
    'startSessionRecording',
    'setCookie',
    'setProperty',
    'triggerEvent',
    'executeCode',
  ];

  const utilityTypes = ['wait', 'demand', 'any', 'all', 'not'];

  let conditions = 0;
  let actions = 0;
  let utilities = 0;

  function countRecursive(stepList: StoryStep[]): void {
    for (const step of stepList) {
      if (conditionTypes.includes(step.type)) {
        conditions++;
      } else if (actionTypes.includes(step.type)) {
        actions++;
      } else if (utilityTypes.includes(step.type)) {
        utilities++;
        // Count nested steps in any/all/not
        if (step.type === 'any' || step.type === 'all') {
          countRecursive(step.steps);
        } else if (step.type === 'not') {
          countRecursive([step.step]);
        }
      }
    }
  }

  countRecursive(steps);
  return { conditions, actions, utilities };
}

function formatRepeatConfig(repeat: Story['repeatAfter']): string {
  if (repeat === 'never') return 'Never repeat';
  if (repeat === 'always') return 'Always run';
  if (repeat === 'session') return 'Once per session';
  if (typeof repeat === 'object') {
    if (repeat.type === 'days') {
      return `Every ${repeat.value} day${repeat.value !== 1 ? 's' : ''}`;
    }
    if (repeat.type === 'pageViews') {
      return `Every ${repeat.value} page view${repeat.value !== 1 ? 's' : ''}`;
    }
    if (repeat.type === 'sessions') {
      return `Every ${repeat.value} session${repeat.value !== 1 ? 's' : ''}`;
    }
  }
  return 'Unknown';
}
