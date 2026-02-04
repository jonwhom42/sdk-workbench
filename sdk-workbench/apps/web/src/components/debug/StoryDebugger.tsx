'use client';

import * as React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronRight,
  BookOpen,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { getStepInfo } from '@/components/stories/StepEditor';
import type { Story, StepResult } from '@workbench/types';
import type { StoryDebugState } from '@/store/debugStore';

interface StoryDebuggerProps {
  stories: Story[];
  activeDebug: StoryDebugState | null;
  debugHistory: StoryDebugState[];
  onStartDebug: (storyId: string) => void;
  onStopDebug: () => void;
  onResetDebug: () => void;
  className?: string;
}

export function StoryDebugger({
  stories,
  activeDebug,
  debugHistory,
  onStartDebug,
  onStopDebug,
  onResetDebug,
  className,
}: StoryDebuggerProps): React.ReactElement {
  const [selectedStoryId, setSelectedStoryId] = React.useState<string>('');

  const handleStartDebug = (): void => {
    if (selectedStoryId) {
      onStartDebug(selectedStoryId);
    }
  };

  return (
    <div className={cn('flex flex-col rounded-lg border bg-card', className)}>
      {/* Header */}
      <div className="flex items-center justify-between border-b px-4 py-3">
        <h3 className="font-medium">Story Debugger</h3>

        <div className="flex items-center gap-2">
          {!activeDebug ? (
            <>
              <Select value={selectedStoryId} onValueChange={setSelectedStoryId}>
                <SelectTrigger className="w-[200px] h-8">
                  <SelectValue placeholder="Select a story" />
                </SelectTrigger>
                <SelectContent>
                  {stories.map((story) => (
                    <SelectItem key={story.id} value={story.id}>
                      {story.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                size="sm"
                onClick={handleStartDebug}
                disabled={!selectedStoryId}
              >
                <Play className="mr-2 h-4 w-4" />
                Debug
              </Button>
            </>
          ) : (
            <>
              <Badge
                variant={activeDebug.state.status === 'running' ? 'default' : 'secondary'}
              >
                {activeDebug.storyName}
              </Badge>

              <Button size="sm" variant="outline" onClick={onStopDebug}>
                <Pause className="mr-2 h-4 w-4" />
                Stop
              </Button>

              <Button size="sm" variant="outline" onClick={onResetDebug}>
                <RotateCcw className="mr-2 h-4 w-4" />
                Reset
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Content */}
      <ScrollArea className="flex-1 h-[400px]">
        {activeDebug ? (
          <DebugSession debug={activeDebug} />
        ) : debugHistory.length > 0 ? (
          <div className="p-4 space-y-4">
            <h4 className="text-sm font-medium text-muted-foreground">Recent Debug Sessions</h4>
            {debugHistory.slice(0, 5).map((session, index) => (
              <DebugHistoryItem key={index} debug={session} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <BookOpen className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <p className="text-sm text-muted-foreground">
              Select a story and click Debug to start
              <br />
              step-by-step evaluation
            </p>
          </div>
        )}
      </ScrollArea>
    </div>
  );
}

interface DebugSessionProps {
  debug: StoryDebugState;
}

function DebugSession({ debug }: DebugSessionProps): React.ReactElement {
  const { state, stepResults } = debug;
  const totalSteps = state.story.steps.length;
  const completedSteps = stepResults.length;
  const progress = totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0;

  const getStatusBadge = (): React.ReactElement => {
    switch (state.status) {
      case 'running':
        return (
          <Badge variant="default" className="bg-blue-500">
            <Loader2 className="mr-1 h-3 w-3 animate-spin" />
            Running
          </Badge>
        );
      case 'completed':
        return (
          <Badge variant="default" className="bg-green-500">
            <CheckCircle2 className="mr-1 h-3 w-3" />
            Completed
          </Badge>
        );
      case 'blocked':
        return (
          <Badge variant="destructive">
            <XCircle className="mr-1 h-3 w-3" />
            Blocked
          </Badge>
        );
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  return (
    <div className="p-4">
      {/* Summary */}
      <div className="mb-4 space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="font-medium">{debug.storyName}</h4>
          {getStatusBadge()}
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span>
            Step {completedSteps} of {totalSteps}
          </span>
          <span>
            {new Date(debug.startedAt).toLocaleTimeString()}
          </span>
        </div>

        <Progress value={progress} className="h-2" />
      </div>

      {/* Steps */}
      <div className="space-y-2">
        {state.story.steps.map((step, index) => {
          const result = stepResults.find((r) => r.index === index);
          const isCurrent = state.status === 'running' && index === state.currentStepIndex;

          return (
            <StepResultItem
              key={index}
              step={step}
              index={index}
              result={result}
              isCurrent={isCurrent}
            />
          );
        })}
      </div>

      {/* Blocked reason */}
      {state.status === 'blocked' && state.blockedReason && (
        <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
          <p className="text-sm text-red-500">{state.blockedReason}</p>
        </div>
      )}
    </div>
  );
}

interface StepResultItemProps {
  step: Story['steps'][0];
  index: number;
  result?: StepResult;
  isCurrent: boolean;
}

function StepResultItem({
  step,
  index,
  result,
  isCurrent,
}: StepResultItemProps): React.ReactElement {
  const stepInfo = getStepInfo(step);

  return (
    <div
      className={cn(
        'flex items-center gap-3 p-3 rounded-lg border transition-colors',
        isCurrent && 'border-blue-500 bg-blue-500/5',
        result?.passed === true && 'border-green-500/50 bg-green-500/5',
        result?.passed === false && 'border-red-500/50 bg-red-500/5',
        !result && !isCurrent && 'border-border bg-muted/30'
      )}
    >
      {/* Status icon */}
      <div className="shrink-0">
        {isCurrent ? (
          <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
        ) : result?.passed === true ? (
          <CheckCircle2 className="h-5 w-5 text-green-500" />
        ) : result?.passed === false ? (
          <XCircle className="h-5 w-5 text-red-500" />
        ) : (
          <div className="h-5 w-5 rounded-full border-2 border-muted-foreground/30" />
        )}
      </div>

      {/* Step number */}
      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
        {index + 1}
      </div>

      {/* Step icon */}
      <div
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-md',
          stepInfo.bgColor
        )}
      >
        <stepInfo.icon className={cn('h-4 w-4', stepInfo.iconColor)} />
      </div>

      {/* Step info */}
      <div className="flex-1 min-w-0">
        <div className="font-medium text-sm">{stepInfo.label}</div>
        <div className="text-xs text-muted-foreground truncate">{stepInfo.summary}</div>
      </div>

      {/* Result details */}
      {result && (
        <div className="text-right shrink-0">
          {result.explanation && (
            <p className="text-xs text-muted-foreground max-w-[150px] truncate">
              {result.explanation}
            </p>
          )}
          <span className="text-xs text-muted-foreground">
            {new Date(result.evaluatedAt).toLocaleTimeString()}
          </span>
        </div>
      )}

      <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
    </div>
  );
}

interface DebugHistoryItemProps {
  debug: StoryDebugState;
}

function DebugHistoryItem({ debug }: DebugHistoryItemProps): React.ReactElement {
  const passedSteps = debug.stepResults.filter((r) => r.passed).length;
  const totalSteps = debug.state.story.steps.length;

  return (
    <div className="p-3 rounded-lg border bg-muted/30">
      <div className="flex items-center justify-between mb-2">
        <span className="font-medium text-sm">{debug.storyName}</span>
        <Badge
          variant={debug.state.status === 'completed' ? 'default' : 'destructive'}
          className={debug.state.status === 'completed' ? 'bg-green-500' : ''}
        >
          {debug.state.status === 'completed' ? 'Completed' : 'Blocked'}
        </Badge>
      </div>
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span>
          {passedSteps}/{totalSteps} steps passed
        </span>
        <span>
          <Clock className="inline h-3 w-3 mr-1" />
          {debug.completedAt
            ? `${((debug.completedAt - debug.startedAt) / 1000).toFixed(1)}s`
            : 'In progress'}
        </span>
        <span>{new Date(debug.startedAt).toLocaleTimeString()}</span>
      </div>
    </div>
  );
}

// Demo debug state for testing
export const DEMO_ACTIVE_DEBUG: StoryDebugState = {
  storyId: 'story-1',
  storyName: 'Homepage Survey',
  startedAt: Date.now() - 5000,
  state: {
    story: {
      id: 'story-1',
      name: 'Homepage Survey',
      enabled: true,
      repeatAfter: 'session',
      steps: [
        { type: 'checkUrl', comparator: 'is', value: '/' },
        { type: 'checkPageTime', comparator: 'greaterOrEqual', value: 30000 },
        { type: 'samplingRate', value: 25 },
        { type: 'showModalSurvey', surveyId: 'homepage-feedback' },
      ],
    },
    status: 'running',
    currentStepIndex: 2,
    stepResults: [],
  },
  stepResults: [
    {
      step: { type: 'checkUrl', comparator: 'is', value: '/' },
      index: 0,
      passed: true,
      actualValue: '/',
      expectedValue: '/',
      evaluatedAt: Date.now() - 4000,
      explanation: 'URL matches exactly',
    },
    {
      step: { type: 'checkPageTime', comparator: 'greaterOrEqual', value: 30000 },
      index: 1,
      passed: true,
      actualValue: 45000,
      expectedValue: 30000,
      evaluatedAt: Date.now() - 3000,
      explanation: '45s >= 30s',
    },
  ],
};
