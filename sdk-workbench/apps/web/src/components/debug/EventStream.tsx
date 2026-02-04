'use client';

import * as React from 'react';
import {
  Search,
  Filter,
  ChevronDown,
  ChevronRight,
  Zap,
  Settings,
  BookOpen,
  MessageSquare,
  Video,
  Globe,
  Tag,
  AlertCircle,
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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import type { EventLogEntry } from '@/store/debugStore';

interface EventStreamProps {
  events: EventLogEntry[];
  isRecording: boolean;
  onFilterChange?: (categories: string[]) => void;
  onSearchChange?: (query: string) => void;
  className?: string;
}

const CATEGORY_CONFIG: Record<
  EventLogEntry['category'],
  { label: string; icon: React.ComponentType<{ className?: string }>; color: string }
> = {
  sdk: { label: 'SDK', icon: Zap, color: 'text-blue-500 bg-blue-500/10' },
  config: { label: 'Config', icon: Settings, color: 'text-purple-500 bg-purple-500/10' },
  story: { label: 'Story', icon: BookOpen, color: 'text-green-500 bg-green-500/10' },
  survey: { label: 'Survey', icon: MessageSquare, color: 'text-orange-500 bg-orange-500/10' },
  recording: { label: 'Recording', icon: Video, color: 'text-red-500 bg-red-500/10' },
  network: { label: 'Network', icon: Globe, color: 'text-cyan-500 bg-cyan-500/10' },
  custom: { label: 'Custom', icon: Tag, color: 'text-gray-500 bg-gray-500/10' },
};

export function EventStream({
  events,
  isRecording,
  onFilterChange,
  onSearchChange,
  className,
}: EventStreamProps): React.ReactElement {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedCategories, setSelectedCategories] = React.useState<string[]>([]);
  const [expandedEvents, setExpandedEvents] = React.useState<Set<string>>(new Set());

  const handleSearchChange = (value: string): void => {
    setSearchQuery(value);
    onSearchChange?.(value);
  };

  const toggleCategory = (category: string): void => {
    const newCategories = selectedCategories.includes(category)
      ? selectedCategories.filter((c) => c !== category)
      : [...selectedCategories, category];
    setSelectedCategories(newCategories);
    onFilterChange?.(newCategories);
  };

  const toggleEventExpanded = (eventId: string): void => {
    const newExpanded = new Set(expandedEvents);
    if (newExpanded.has(eventId)) {
      newExpanded.delete(eventId);
    } else {
      newExpanded.add(eventId);
    }
    setExpandedEvents(newExpanded);
  };

  // Filter events
  const filteredEvents = React.useMemo(() => {
    return events.filter((event) => {
      if (selectedCategories.length > 0 && !selectedCategories.includes(event.category)) {
        return false;
      }
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          event.type.toLowerCase().includes(query) ||
          JSON.stringify(event.data).toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [events, selectedCategories, searchQuery]);

  return (
    <div className={cn('flex flex-col rounded-lg border bg-card', className)}>
      {/* Header */}
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <h3 className="font-medium">Events</h3>
          <Badge variant="outline">{filteredEvents.length}</Badge>
          {isRecording && (
            <Badge variant="default" className="bg-red-500 animate-pulse">
              Recording
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search events..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="h-8 w-48 rounded-md border border-input bg-background pl-8 pr-3 text-sm"
            />
          </div>

          {/* Category filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Filter className="mr-2 h-4 w-4" />
                Filter
                {selectedCategories.length > 0 && (
                  <Badge variant="secondary" className="ml-2">
                    {selectedCategories.length}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Event Categories</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {Object.entries(CATEGORY_CONFIG).map(([key, config]) => (
                <DropdownMenuCheckboxItem
                  key={key}
                  checked={selectedCategories.includes(key)}
                  onCheckedChange={() => toggleCategory(key)}
                >
                  <config.icon className="mr-2 h-4 w-4" />
                  {config.label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Event list */}
      <ScrollArea className="flex-1 h-[400px]">
        {filteredEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Zap className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <p className="text-sm text-muted-foreground">
              {isRecording
                ? 'Waiting for events...'
                : 'Start recording to capture SDK events'}
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {filteredEvents.map((event) => (
              <EventItem
                key={event.id}
                event={event}
                isExpanded={expandedEvents.has(event.id)}
                onToggle={() => toggleEventExpanded(event.id)}
              />
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}

interface EventItemProps {
  event: EventLogEntry;
  isExpanded: boolean;
  onToggle: () => void;
}

function EventItem({ event, isExpanded, onToggle }: EventItemProps): React.ReactElement {
  const config = CATEGORY_CONFIG[event.category];
  const Icon = config.icon;
  const isError = event.type.includes('error');
  const timestamp = new Date(event.timestamp).toLocaleTimeString();

  return (
    <Collapsible open={isExpanded} onOpenChange={onToggle}>
      <CollapsibleTrigger asChild>
        <div
          className={cn(
            'flex items-center gap-3 px-4 py-2 cursor-pointer hover:bg-muted/50 transition-colors',
            isError && 'bg-red-500/5'
          )}
        >
          <div className={cn('flex h-6 w-6 items-center justify-center rounded', config.color)}>
            {isError ? (
              <AlertCircle className="h-3.5 w-3.5 text-red-500" />
            ) : (
              <Icon className="h-3.5 w-3.5" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm truncate">{event.type}</span>
              <Badge variant="outline" className="text-xs shrink-0">
                {config.label}
              </Badge>
            </div>
          </div>

          <span className="text-xs text-muted-foreground shrink-0">{timestamp}</span>

          {event.data !== undefined && (
            isExpanded ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )
          )}
        </div>
      </CollapsibleTrigger>

      {event.data !== undefined && (
        <CollapsibleContent>
          <div className="px-4 py-3 bg-muted/30 border-t">
            <pre className="text-xs font-mono overflow-x-auto whitespace-pre-wrap">
              {JSON.stringify(event.data, null, 2)}
            </pre>
          </div>
        </CollapsibleContent>
      )}
    </Collapsible>
  );
}
