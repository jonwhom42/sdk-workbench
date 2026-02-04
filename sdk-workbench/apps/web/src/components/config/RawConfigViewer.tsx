'use client';

import * as React from 'react';
import { Copy, Check, Download, Search, Expand, Shrink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { SDKConfig } from '@workbench/types';

interface RawConfigViewerProps {
  config: SDKConfig;
  className?: string;
  maxHeight?: string;
}

export function RawConfigViewer({
  config,
  className,
  maxHeight = '500px',
}: RawConfigViewerProps): React.ReactElement {
  const [copied, setCopied] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isExpanded, setIsExpanded] = React.useState(false);

  const jsonString = React.useMemo(() => {
    return JSON.stringify(config, null, 2);
  }, [config]);

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(jsonString);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleDownload = (): void => {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${config.siteKey}-${config.container}-config.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Simple syntax highlighting
  const highlightedJson = React.useMemo(() => {
    const lines = jsonString.split('\n');
    return lines.map((line, index) => {
      const lineNumber = index + 1;
      const matchesSearch =
        searchQuery && line.toLowerCase().includes(searchQuery.toLowerCase());

      // Simple regex-based highlighting
      let highlightedLine = line
        // Keys
        .replace(
          /"([^"]+)":/g,
          '<span class="text-blue-500 dark:text-blue-400">"$1"</span>:'
        )
        // String values
        .replace(
          /: "([^"]*)"/g,
          ': <span class="text-green-600 dark:text-green-400">"$1"</span>'
        )
        // Numbers
        .replace(
          /: (\d+)/g,
          ': <span class="text-orange-500 dark:text-orange-400">$1</span>'
        )
        // Booleans
        .replace(
          /: (true|false)/g,
          ': <span class="text-purple-500 dark:text-purple-400">$1</span>'
        )
        // Null
        .replace(
          /: (null)/g,
          ': <span class="text-gray-500 dark:text-gray-400">$1</span>'
        );

      return (
        <div
          key={lineNumber}
          className={cn(
            'flex',
            matchesSearch && 'bg-yellow-200 dark:bg-yellow-900/50'
          )}
        >
          <span className="w-12 shrink-0 select-none pr-4 text-right text-muted-foreground">
            {lineNumber}
          </span>
          <span
            className="flex-1"
            dangerouslySetInnerHTML={{ __html: highlightedLine }}
          />
        </div>
      );
    });
  }, [jsonString, searchQuery]);

  return (
    <Card className={cn('flex flex-col', className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Raw Configuration</CardTitle>
            <CardDescription>
              Complete SDK configuration in JSON format
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setIsExpanded(!isExpanded)}
                >
                  {isExpanded ? (
                    <Shrink className="h-4 w-4" />
                  ) : (
                    <Expand className="h-4 w-4" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {isExpanded ? 'Collapse' : 'Expand'}
              </TooltipContent>
            </Tooltip>
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" onClick={handleDownload}>
                  <Download className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Download JSON</TooltipContent>
            </Tooltip>
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" onClick={handleCopy}>
                  {copied ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>{copied ? 'Copied!' : 'Copy JSON'}</TooltipContent>
            </Tooltip>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 pt-0">
        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search in JSON..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 w-full rounded-md border border-input bg-background pl-10 pr-4 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
        </div>

        {/* JSON Content */}
        <ScrollArea
          className="rounded-md border bg-muted/30"
          style={{ height: isExpanded ? '70vh' : maxHeight }}
        >
          <pre className="p-4 text-sm font-mono leading-relaxed">
            {highlightedJson}
          </pre>
        </ScrollArea>

        {/* Stats */}
        <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
          <span>{jsonString.split('\n').length} lines</span>
          <span>{(jsonString.length / 1024).toFixed(1)} KB</span>
        </div>
      </CardContent>
    </Card>
  );
}
