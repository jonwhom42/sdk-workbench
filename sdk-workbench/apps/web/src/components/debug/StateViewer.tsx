'use client';

import * as React from 'react';
import {
  Monitor,
  Globe,
  User,
  Hash,
  RefreshCw,
  Copy,
  Check,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { SDKData } from '@workbench/types';

interface StateViewerProps {
  sdkData: SDKData | null;
  lastUpdate: number | null;
  onRefresh?: () => void;
  className?: string;
}

export function StateViewer({
  sdkData,
  lastUpdate,
  onRefresh,
  className,
}: StateViewerProps): React.ReactElement {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async (): Promise<void> => {
    if (!sdkData) return;
    await navigator.clipboard.writeText(JSON.stringify(sdkData, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formattedLastUpdate = lastUpdate
    ? new Date(lastUpdate).toLocaleTimeString()
    : 'Never';

  return (
    <div className={cn('flex flex-col rounded-lg border bg-card', className)}>
      {/* Header */}
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <h3 className="font-medium">SDK State</h3>
          {lastUpdate && (
            <span className="text-xs text-muted-foreground">
              Updated: {formattedLastUpdate}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleCopy}>
                {copied ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Copy to clipboard</TooltipContent>
          </Tooltip>

          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onRefresh}>
                <RefreshCw className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Refresh state</TooltipContent>
          </Tooltip>
        </div>
      </div>

      {/* Content */}
      <ScrollArea className="flex-1 h-[400px]">
        {!sdkData ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Monitor className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <p className="text-sm text-muted-foreground">
              No SDK state available.
              <br />
              Connect to a page with the SDK to see state.
            </p>
          </div>
        ) : (
          <div className="p-4 space-y-6">
            {/* Basic Info */}
            <StateSection title="Basic Info" icon={Globe}>
              <StateRow label="Site Key" value={sdkData.siteKey} />
              <StateRow label="Container" value={sdkData.container} />
              <StateRow label="SDK Version" value={sdkData.sdkVersion} />
              <StateRow label="Current URL" value={sdkData.url} mono />
              <StateRow label="Referrer" value={sdkData.referrer || 'None'} mono />
              <StateRow label="Pagename" value={sdkData.pagename} />
            </StateSection>

            {/* Device Info */}
            <StateSection title="Device" icon={Monitor}>
              <StateRow label="Type" value={sdkData.device.type} />
              <StateRow label="OS" value={`${sdkData.device.os} ${sdkData.device.osVersion}`} />
            </StateSection>

            {/* Browser Info */}
            <StateSection title="Browser" icon={Globe}>
              <StateRow label="Name" value={sdkData.browser.name} />
              <StateRow label="Version" value={sdkData.browser.version} />
              <StateRow label="Language" value={sdkData.browser.language} />
            </StateSection>

            {/* Visitor Info */}
            <StateSection title="Visitor" icon={User}>
              <StateRow label="ID" value={sdkData.visitor.id} mono />
              <StateRow label="Session ID" value={sdkData.visitor.sessionId} mono />
              <StateRow label="Page Views" value={String(sdkData.visitor.pageViews)} />
              <StateRow label="Session Page Views" value={String(sdkData.visitor.sessionPageViews)} />
              <StateRow
                label="First Visit"
                value={new Date(sdkData.visitor.firstVisit).toLocaleString()}
              />
              <StateRow
                label="Last Visit"
                value={new Date(sdkData.visitor.lastVisit).toLocaleString()}
              />
              <StateRow
                label="New Visitor"
                value={sdkData.visitor.isNewVisitor ? 'Yes' : 'No'}
              />
            </StateSection>

            {/* Properties */}
            <StateSection title="Properties (CPPs)" icon={Hash}>
              {Object.keys(sdkData.properties).length === 0 ? (
                <p className="text-sm text-muted-foreground">No properties set</p>
              ) : (
                Object.entries(sdkData.properties).map(([key, value]) => (
                  <StateRow
                    key={key}
                    label={key}
                    value={typeof value === 'object' ? JSON.stringify(value) : String(value)}
                    mono
                  />
                ))
              )}
            </StateSection>
          </div>
        )}
      </ScrollArea>
    </div>
  );
}

interface StateSectionProps {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}

function StateSection({ title, icon: Icon, children }: StateSectionProps): React.ReactElement {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <h4 className="font-medium text-sm">{title}</h4>
      </div>
      <div className="space-y-2 ml-6">{children}</div>
    </div>
  );
}

interface StateRowProps {
  label: string;
  value: string;
  mono?: boolean;
}

function StateRow({ label, value, mono }: StateRowProps): React.ReactElement {
  return (
    <div className="flex justify-between gap-4 text-sm">
      <span className="text-muted-foreground shrink-0">{label}</span>
      <span className={cn('text-right truncate', mono && 'font-mono text-xs')}>
        {value}
      </span>
    </div>
  );
}

// Demo SDK data for testing
export const DEMO_SDK_DATA: SDKData = {
  siteKey: 'demo-site',
  container: 'draft',
  sdkVersion: '2.1.0',
  url: 'https://example.com/products/widget',
  referrer: 'https://google.com',
  pagename: 'Product Pages',
  device: {
    type: 'desktop',
    os: 'Windows',
    osVersion: '11',
  },
  browser: {
    name: 'Chrome',
    version: '120.0.0',
    language: 'en-US',
  },
  visitor: {
    id: 'v_abc123def456',
    sessionId: 's_xyz789ghi012',
    pageViews: 15,
    sessionPageViews: 3,
    firstVisit: Date.now() - 7 * 24 * 60 * 60 * 1000, // 7 days ago
    lastVisit: Date.now() - 60 * 1000, // 1 minute ago
    isNewVisitor: false,
  },
  properties: {
    userType: 'member',
    cartValue: 149.99,
    pageCategory: 'electronics',
    hasAccount: true,
  },
};
