'use client';

import * as React from 'react';
import {
  Search,
  ChevronDown,
  ChevronRight,
  Globe,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { NetworkLogEntry } from '@/store/debugStore';

interface NetworkLogProps {
  requests: NetworkLogEntry[];
  isRecording: boolean;
  className?: string;
}

export function NetworkLog({
  requests,
  isRecording,
  className,
}: NetworkLogProps): React.ReactElement {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [expandedRequests, setExpandedRequests] = React.useState<Set<string>>(new Set());

  const toggleExpanded = (id: string): void => {
    const newExpanded = new Set(expandedRequests);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRequests(newExpanded);
  };

  // Filter requests
  const filteredRequests = React.useMemo(() => {
    if (!searchQuery) return requests;
    const query = searchQuery.toLowerCase();
    return requests.filter((req) => req.url.toLowerCase().includes(query));
  }, [requests, searchQuery]);

  return (
    <div className={cn('flex flex-col rounded-lg border bg-card', className)}>
      {/* Header */}
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <h3 className="font-medium">Network</h3>
          <Badge variant="outline">{filteredRequests.length}</Badge>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search URLs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-8 w-64 rounded-md border border-input bg-background pl-8 pr-3 text-sm"
          />
        </div>
      </div>

      {/* Request list */}
      <ScrollArea className="flex-1 h-[400px]">
        {filteredRequests.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Globe className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <p className="text-sm text-muted-foreground">
              {isRecording ? 'Waiting for network requests...' : 'No network requests captured'}
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {filteredRequests.map((request) => (
              <NetworkRequestItem
                key={request.id}
                request={request}
                isExpanded={expandedRequests.has(request.id)}
                onToggle={() => toggleExpanded(request.id)}
              />
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}

interface NetworkRequestItemProps {
  request: NetworkLogEntry;
  isExpanded: boolean;
  onToggle: () => void;
}

function NetworkRequestItem({
  request,
  isExpanded,
  onToggle,
}: NetworkRequestItemProps): React.ReactElement {
  const timestamp = new Date(request.timestamp).toLocaleTimeString();
  const isPending = request.status === null;
  const isError = request.status !== null && request.status >= 400;

  // Extract path from URL
  let path = request.url;
  try {
    const url = new URL(request.url);
    path = url.pathname + url.search;
  } catch {
    // Keep full URL if parsing fails
  }

  return (
    <Collapsible open={isExpanded} onOpenChange={onToggle}>
      <CollapsibleTrigger asChild>
        <div
          className={cn(
            'flex items-center gap-3 px-4 py-2 cursor-pointer hover:bg-muted/50 transition-colors',
            isError && 'bg-red-500/5'
          )}
        >
          {/* Status indicator */}
          <div className="shrink-0">
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            ) : isError ? (
              <XCircle className="h-4 w-4 text-red-500" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            )}
          </div>

          {/* Method badge */}
          <Badge
            variant="outline"
            className={cn(
              'shrink-0 font-mono text-xs',
              request.method === 'GET' && 'border-blue-500 text-blue-500',
              request.method === 'POST' && 'border-green-500 text-green-500',
              request.method === 'PUT' && 'border-yellow-500 text-yellow-500',
              request.method === 'DELETE' && 'border-red-500 text-red-500'
            )}
          >
            {request.method}
          </Badge>

          {/* URL */}
          <div className="flex-1 min-w-0">
            <span className="font-mono text-sm truncate block">{path}</span>
          </div>

          {/* Status code */}
          <Badge
            variant={isError ? 'destructive' : isPending ? 'secondary' : 'default'}
            className="shrink-0"
          >
            {isPending ? 'Pending' : request.status}
          </Badge>

          {/* Duration */}
          {request.duration !== null && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
              <Clock className="h-3 w-3" />
              {request.duration}ms
            </div>
          )}

          {/* Timestamp */}
          <span className="text-xs text-muted-foreground shrink-0">{timestamp}</span>

          {/* Expand icon */}
          {isExpanded ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          )}
        </div>
      </CollapsibleTrigger>

      <CollapsibleContent>
        <div className="px-4 py-3 bg-muted/30 border-t">
          <Tabs defaultValue="headers" className="w-full">
            <TabsList className="h-8">
              <TabsTrigger value="headers" className="text-xs">Headers</TabsTrigger>
              <TabsTrigger value="request" className="text-xs">Request</TabsTrigger>
              <TabsTrigger value="response" className="text-xs">Response</TabsTrigger>
            </TabsList>

            <TabsContent value="headers" className="mt-2">
              <div className="space-y-2">
                <div>
                  <p className="text-xs font-medium mb-1">Request Headers</p>
                  <pre className="text-xs font-mono bg-background p-2 rounded overflow-x-auto">
                    {request.request?.headers
                      ? JSON.stringify(request.request.headers, null, 2)
                      : 'No headers'}
                  </pre>
                </div>
                {request.response && (
                  <div>
                    <p className="text-xs font-medium mb-1">Response Headers</p>
                    <pre className="text-xs font-mono bg-background p-2 rounded overflow-x-auto">
                      {request.response.headers
                        ? JSON.stringify(request.response.headers, null, 2)
                        : 'No headers'}
                    </pre>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="request" className="mt-2">
              <pre className="text-xs font-mono bg-background p-2 rounded overflow-x-auto max-h-[200px]">
                {request.request?.body
                  ? JSON.stringify(request.request.body, null, 2)
                  : 'No request body'}
              </pre>
            </TabsContent>

            <TabsContent value="response" className="mt-2">
              <pre className="text-xs font-mono bg-background p-2 rounded overflow-x-auto max-h-[200px]">
                {request.response?.body
                  ? JSON.stringify(request.response.body, null, 2)
                  : isPending ? 'Pending...' : 'No response body'}
              </pre>
            </TabsContent>
          </Tabs>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

// Demo network requests for testing
export const DEMO_NETWORK_REQUESTS: NetworkLogEntry[] = [
  {
    id: 'net-1',
    url: 'https://api.verint.com/config/demo-site/draft',
    method: 'GET',
    status: 200,
    duration: 145,
    timestamp: Date.now() - 5000,
    intercepted: false,
    overridden: false,
    request: {
      headers: { 'Accept': 'application/json' },
    },
    response: {
      headers: { 'Content-Type': 'application/json' },
      body: { siteKey: 'demo-site', version: '1.0.0' },
    },
  },
  {
    id: 'net-2',
    url: 'https://api.verint.com/survey/homepage-feedback',
    method: 'GET',
    status: 200,
    duration: 89,
    timestamp: Date.now() - 4000,
    intercepted: false,
    overridden: false,
    request: {
      headers: { 'Accept': 'application/json' },
    },
    response: {
      headers: { 'Content-Type': 'application/json' },
      body: { surveyId: 'homepage-feedback', questions: [] },
    },
  },
  {
    id: 'net-3',
    url: 'https://api.verint.com/events',
    method: 'POST',
    status: 202,
    duration: 52,
    timestamp: Date.now() - 3000,
    intercepted: false,
    overridden: false,
    request: {
      headers: { 'Content-Type': 'application/json' },
      body: { type: 'page:view', timestamp: Date.now() },
    },
    response: {
      headers: {},
      body: { success: true },
    },
  },
  {
    id: 'net-4',
    url: 'https://api.verint.com/survey/missing-survey',
    method: 'GET',
    status: 404,
    duration: 120,
    timestamp: Date.now() - 2000,
    intercepted: false,
    overridden: false,
    request: {
      headers: { 'Accept': 'application/json' },
    },
    response: {
      headers: { 'Content-Type': 'application/json' },
      body: { error: 'Survey not found' },
    },
  },
];
