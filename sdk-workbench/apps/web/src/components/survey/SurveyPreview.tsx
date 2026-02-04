'use client';

import * as React from 'react';
import {
  X,
  Maximize2,
  Minimize2,
  RefreshCw,
  ExternalLink,
  Monitor,
  Tablet,
  Smartphone,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { SurveyMode } from '@workbench/types';

type DevicePreview = 'desktop' | 'tablet' | 'mobile';

interface SurveyPreviewProps {
  surveyId: string;
  surveyName?: string;
  mode: SurveyMode;
  previewUrl?: string;
  onClose?: () => void;
  onRefresh?: () => void;
  className?: string;
}

const DEVICE_SIZES: Record<DevicePreview, { width: number; height: number; label: string }> = {
  desktop: { width: 1200, height: 800, label: 'Desktop (1200×800)' },
  tablet: { width: 768, height: 1024, label: 'Tablet (768×1024)' },
  mobile: { width: 375, height: 667, label: 'Mobile (375×667)' },
};

export function SurveyPreview({
  surveyId,
  surveyName,
  mode,
  previewUrl,
  onClose,
  onRefresh,
  className,
}: SurveyPreviewProps): React.ReactElement {
  const [device, setDevice] = React.useState<DevicePreview>('desktop');
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);
  const iframeRef = React.useRef<HTMLIFrameElement>(null);

  const deviceSize = DEVICE_SIZES[device];

  const handleRefresh = (): void => {
    setIsLoading(true);
    if (iframeRef.current) {
      iframeRef.current.src = iframeRef.current.src;
    }
    onRefresh?.();
    // Simulate loading complete after a short delay
    setTimeout(() => setIsLoading(false), 500);
  };

  // Generate preview URL if not provided
  const actualPreviewUrl = previewUrl || `/api/preview/survey/${surveyId}?mode=${mode}`;

  return (
    <div
      className={cn(
        'flex flex-col rounded-lg border bg-card overflow-hidden',
        isFullscreen && 'fixed inset-4 z-50',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b px-4 py-3 bg-muted/30">
        <div className="flex items-center gap-3">
          <h3 className="font-medium">{surveyName || `Survey ${surveyId}`}</h3>
          <Badge variant="outline">{mode}</Badge>
        </div>

        <div className="flex items-center gap-1">
          {/* Device selector */}
          <div className="flex border rounded-md mr-2">
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <Button
                  variant={device === 'desktop' ? 'secondary' : 'ghost'}
                  size="icon"
                  className="h-8 w-8 rounded-r-none"
                  onClick={() => setDevice('desktop')}
                >
                  <Monitor className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Desktop</TooltipContent>
            </Tooltip>

            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <Button
                  variant={device === 'tablet' ? 'secondary' : 'ghost'}
                  size="icon"
                  className="h-8 w-8 rounded-none border-x"
                  onClick={() => setDevice('tablet')}
                >
                  <Tablet className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Tablet</TooltipContent>
            </Tooltip>

            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <Button
                  variant={device === 'mobile' ? 'secondary' : 'ghost'}
                  size="icon"
                  className="h-8 w-8 rounded-l-none"
                  onClick={() => setDevice('mobile')}
                >
                  <Smartphone className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Mobile</TooltipContent>
            </Tooltip>
          </div>

          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleRefresh}>
                <RefreshCw className={cn('h-4 w-4', isLoading && 'animate-spin')} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Refresh</TooltipContent>
          </Tooltip>

          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => window.open(actualPreviewUrl, '_blank')}
              >
                <ExternalLink className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Open in new tab</TooltipContent>
          </Tooltip>

          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setIsFullscreen(!isFullscreen)}
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>{isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}</TooltipContent>
          </Tooltip>

          {onClose && (
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}>
                  <X className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Close</TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>

      {/* Preview container */}
      <div className="flex-1 overflow-auto p-4 bg-muted/10 flex items-center justify-center min-h-[400px]">
        <div
          className="relative bg-white rounded-lg shadow-lg overflow-hidden transition-all duration-300"
          style={{
            width: isFullscreen ? '100%' : Math.min(deviceSize.width, 1200),
            height: isFullscreen ? '100%' : deviceSize.height,
            maxWidth: '100%',
            maxHeight: '100%',
          }}
        >
          {/* Device frame */}
          {!isFullscreen && device !== 'desktop' && (
            <div className="absolute inset-0 pointer-events-none border-8 border-gray-800 rounded-xl" />
          )}

          {/* Loading overlay */}
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10">
              <div className="flex flex-col items-center gap-2">
                <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Loading survey...</p>
              </div>
            </div>
          )}

          {/* Demo placeholder - in real app this would be an iframe */}
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/5 to-primary/10">
            <div className="text-center p-8 max-w-md">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Monitor className="h-8 w-8 text-primary" />
              </div>
              <h4 className="font-medium text-lg mb-2">Survey Preview</h4>
              <p className="text-sm text-muted-foreground mb-4">
                Survey "{surveyName || surveyId}" will render here in {mode} mode.
              </p>
              <Badge>{deviceSize.label}</Badge>
            </div>
          </div>

          {/* Actual iframe would go here in real implementation */}
          {/* <iframe
            ref={iframeRef}
            src={actualPreviewUrl}
            onLoad={handleIframeLoad}
            className="w-full h-full border-0"
            title={`Survey Preview: ${surveyName || surveyId}`}
          /> */}
        </div>
      </div>

      {/* Footer */}
      <div className="border-t px-4 py-2 bg-muted/30">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Preview Mode: {mode}</span>
          <span>{deviceSize.label}</span>
        </div>
      </div>
    </div>
  );
}
