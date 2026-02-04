'use client';

import * as React from 'react';
import {
  Search,
  Filter,
  AlertCircle,
  Info,
  AlertTriangle,
  Bug,
  Terminal,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { ConsoleLogEntry } from '@/store/debugStore';

interface ConsoleLogProps {
  logs: ConsoleLogEntry[];
  isRecording: boolean;
  className?: string;
}

const LEVEL_CONFIG: Record<
  ConsoleLogEntry['level'],
  { label: string; icon: React.ComponentType<{ className?: string }>; color: string }
> = {
  log: { label: 'Log', icon: Terminal, color: 'text-foreground' },
  info: { label: 'Info', icon: Info, color: 'text-blue-500' },
  warn: { label: 'Warning', icon: AlertTriangle, color: 'text-yellow-500' },
  error: { label: 'Error', icon: AlertCircle, color: 'text-red-500' },
  debug: { label: 'Debug', icon: Bug, color: 'text-purple-500' },
};

export function ConsoleLog({
  logs,
  isRecording,
  className,
}: ConsoleLogProps): React.ReactElement {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedLevels, setSelectedLevels] = React.useState<string[]>([]);

  const toggleLevel = (level: string): void => {
    setSelectedLevels((prev) =>
      prev.includes(level) ? prev.filter((l) => l !== level) : [...prev, level]
    );
  };

  // Filter logs
  const filteredLogs = React.useMemo(() => {
    return logs.filter((log) => {
      if (selectedLevels.length > 0 && !selectedLevels.includes(log.level)) {
        return false;
      }
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return log.message.toLowerCase().includes(query);
      }
      return true;
    });
  }, [logs, selectedLevels, searchQuery]);

  return (
    <div className={cn('flex flex-col rounded-lg border bg-card', className)}>
      {/* Header */}
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <h3 className="font-medium">Console</h3>
          <Badge variant="outline">{filteredLogs.length}</Badge>
        </div>

        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search logs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 w-48 rounded-md border border-input bg-background pl-8 pr-3 text-sm"
            />
          </div>

          {/* Level filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Filter className="mr-2 h-4 w-4" />
                Level
                {selectedLevels.length > 0 && (
                  <Badge variant="secondary" className="ml-2">
                    {selectedLevels.length}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Log Levels</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {Object.entries(LEVEL_CONFIG).map(([key, config]) => (
                <DropdownMenuCheckboxItem
                  key={key}
                  checked={selectedLevels.includes(key)}
                  onCheckedChange={() => toggleLevel(key)}
                >
                  <config.icon className={cn('mr-2 h-4 w-4', config.color)} />
                  {config.label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Log list */}
      <ScrollArea className="flex-1 h-[400px]">
        {filteredLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Terminal className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <p className="text-sm text-muted-foreground">
              {isRecording ? 'Waiting for console output...' : 'No console logs captured'}
            </p>
          </div>
        ) : (
          <div className="font-mono text-sm">
            {filteredLogs.map((log) => (
              <LogEntry key={log.id} log={log} />
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}

interface LogEntryProps {
  log: ConsoleLogEntry;
}

function LogEntry({ log }: LogEntryProps): React.ReactElement {
  const config = LEVEL_CONFIG[log.level];
  const Icon = config.icon;
  const timestamp = new Date(log.timestamp).toLocaleTimeString();

  return (
    <div
      className={cn(
        'flex items-start gap-2 px-4 py-2 border-b border-border/50 hover:bg-muted/30',
        log.level === 'error' && 'bg-red-500/5',
        log.level === 'warn' && 'bg-yellow-500/5'
      )}
    >
      <Icon className={cn('h-4 w-4 mt-0.5 shrink-0', config.color)} />
      <div className="flex-1 min-w-0">
        <pre className="whitespace-pre-wrap break-all text-xs">{log.message}</pre>
        {log.source && (
          <span className="text-xs text-muted-foreground">{log.source}</span>
        )}
      </div>
      <span className="text-xs text-muted-foreground shrink-0">{timestamp}</span>
    </div>
  );
}

// Demo console logs for testing
export const DEMO_CONSOLE_LOGS: ConsoleLogEntry[] = [
  {
    id: 'log-1',
    level: 'info',
    message: '[SDK] Initialized with siteKey: demo-site',
    timestamp: Date.now() - 5000,
    source: 'sdk.js:42',
  },
  {
    id: 'log-2',
    level: 'log',
    message: '[Config] Loaded configuration v1.0.0',
    timestamp: Date.now() - 4500,
    source: 'config.js:128',
  },
  {
    id: 'log-3',
    level: 'debug',
    message: '[RulesEngine] Evaluating 5 stories',
    timestamp: Date.now() - 4000,
    source: 'rules.js:56',
  },
  {
    id: 'log-4',
    level: 'warn',
    message: '[Story] Homepage Survey blocked - sampling rate not met',
    timestamp: Date.now() - 3500,
    source: 'story.js:234',
  },
  {
    id: 'log-5',
    level: 'log',
    message: '[Story] Exit Intent started - waiting for trigger',
    timestamp: Date.now() - 3000,
    source: 'story.js:156',
  },
  {
    id: 'log-6',
    level: 'error',
    message: '[Survey] Failed to load survey template: 404 Not Found',
    timestamp: Date.now() - 2000,
    source: 'survey.js:89',
  },
];
