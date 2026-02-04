'use client';

import * as React from 'react';
import {
  ZoomIn,
  ZoomOut,
  Maximize,
  Plus,
  ArrowDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { getStepInfo } from './StepEditor';
import type { Story, StoryStep } from '@workbench/types';

interface StoryFlowCanvasProps {
  story: Story;
  selectedStepIndex?: number | null;
  onSelectStep?: (index: number) => void;
  onAddStep?: (afterIndex: number) => void;
  className?: string;
  readOnly?: boolean;
}

export function StoryFlowCanvas({
  story,
  selectedStepIndex,
  onSelectStep,
  onAddStep,
  className,
  readOnly = false,
}: StoryFlowCanvasProps): React.ReactElement {
  const [zoom, setZoom] = React.useState(1);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const handleZoomIn = (): void => {
    setZoom((prev) => Math.min(prev + 0.1, 2));
  };

  const handleZoomOut = (): void => {
    setZoom((prev) => Math.max(prev - 0.1, 0.5));
  };

  const handleResetZoom = (): void => {
    setZoom(1);
  };

  return (
    <div className={cn('flex flex-col border rounded-lg bg-card', className)}>
      {/* Toolbar */}
      <div className="flex items-center justify-between border-b px-4 py-2">
        <div className="flex items-center gap-2">
          <h3 className="font-medium text-sm">Story Flow</h3>
          <Badge variant="outline" className="text-xs">
            {story.steps.length} steps
          </Badge>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={handleZoomOut}
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="text-xs text-muted-foreground w-12 text-center">
            {Math.round(zoom * 100)}%
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={handleZoomIn}
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={handleResetZoom}
          >
            <Maximize className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Canvas */}
      <ScrollArea className="flex-1 h-[500px]">
        <div
          ref={containerRef}
          className="p-8 min-h-full"
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'top center',
          }}
        >
          {story.steps.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-muted-foreground mb-4">No steps in this story</p>
              {!readOnly && (
                <Button size="sm" onClick={() => onAddStep?.(-1)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add First Step
                </Button>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              {/* Start node */}
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500/10 border-2 border-green-500 text-green-500">
                <div className="h-3 w-3 rounded-full bg-green-500" />
              </div>

              {story.steps.map((step, index) => (
                <React.Fragment key={index}>
                  {/* Connector */}
                  <div className="flex flex-col items-center">
                    <div className="w-0.5 h-4 bg-border" />
                    {!readOnly && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 rounded-full hover:bg-primary/10 opacity-0 hover:opacity-100 transition-opacity"
                        onClick={() => onAddStep?.(index - 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    )}
                    <div className="w-0.5 h-4 bg-border" />
                    <ArrowDown className="h-4 w-4 text-muted-foreground" />
                  </div>

                  {/* Step node */}
                  <FlowNode
                    step={step}
                    index={index}
                    isSelected={selectedStepIndex === index}
                    onClick={() => onSelectStep?.(index)}
                  />
                </React.Fragment>
              ))}

              {/* End connector and node */}
              <div className="flex flex-col items-center">
                <div className="w-0.5 h-4 bg-border" />
                {!readOnly && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 rounded-full hover:bg-primary/10 opacity-0 hover:opacity-100 transition-opacity"
                    onClick={() => onAddStep?.(story.steps.length - 1)}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                )}
                <div className="w-0.5 h-4 bg-border" />
                <ArrowDown className="h-4 w-4 text-muted-foreground" />
              </div>

              {/* End node */}
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500/10 border-2 border-red-500">
                <div className="h-3 w-3 rounded-sm bg-red-500" />
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

// Individual flow node component
interface FlowNodeProps {
  step: StoryStep;
  index: number;
  isSelected: boolean;
  onClick: () => void;
}

function FlowNode({
  step,
  index,
  isSelected,
  onClick,
}: FlowNodeProps): React.ReactElement {
  const stepInfo = getStepInfo(step);

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 rounded-lg border-2 bg-card px-4 py-3 transition-all hover:shadow-md min-w-[200px] max-w-[300px]',
        isSelected
          ? 'border-primary ring-2 ring-primary/20'
          : 'border-border hover:border-muted-foreground/50'
      )}
    >
      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
        {index + 1}
      </div>

      <div
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-md',
          stepInfo.bgColor
        )}
      >
        <stepInfo.icon className={cn('h-4 w-4', stepInfo.iconColor)} />
      </div>

      <div className="min-w-0 text-left">
        <div className="font-medium text-sm truncate">{stepInfo.label}</div>
        <div className="text-xs text-muted-foreground truncate">
          {stepInfo.summary}
        </div>
      </div>
    </button>
  );
}

// Compact flow view for embedding in smaller spaces
interface CompactFlowViewProps {
  steps: StoryStep[];
  className?: string;
}

export function CompactFlowView({
  steps,
  className,
}: CompactFlowViewProps): React.ReactElement {
  return (
    <div className={cn('flex items-center gap-1 flex-wrap', className)}>
      {steps.map((step, index) => {
        const stepInfo = getStepInfo(step);
        return (
          <React.Fragment key={index}>
            {index > 0 && (
              <ArrowDown className="h-3 w-3 text-muted-foreground rotate-[-90deg]" />
            )}
            <div
              className={cn(
                'flex items-center gap-1 rounded px-2 py-1 text-xs',
                stepInfo.bgColor
              )}
            >
              <stepInfo.icon className={cn('h-3 w-3', stepInfo.iconColor)} />
              <span className="truncate max-w-[80px]">{stepInfo.label}</span>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
}
