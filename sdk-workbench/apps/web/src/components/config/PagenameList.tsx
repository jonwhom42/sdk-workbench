'use client';

import * as React from 'react';
import {
  Plus,
  Search,
  MoreVertical,
  Edit,
  Trash2,
  Copy,
  Link,
  CheckCircle2,
  XCircle,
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
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { PagenameDefinition } from '@workbench/types';

interface PagenameListProps {
  pagenames: PagenameDefinition[];
  selectedId?: string | null;
  testUrl?: string;
  onSelect?: (id: string) => void;
  onAdd?: () => void;
  onEdit?: (pagename: PagenameDefinition) => void;
  onDelete?: (id: string) => void;
  onDuplicate?: (pagename: PagenameDefinition) => void;
  onTest?: (pagename: PagenameDefinition) => void;
  className?: string;
  readOnly?: boolean;
}

export function PagenameList({
  pagenames,
  selectedId,
  testUrl,
  onSelect,
  onAdd,
  onEdit,
  onDelete,
  onDuplicate,
  onTest,
  className,
  readOnly = false,
}: PagenameListProps): React.ReactElement {
  const [searchQuery, setSearchQuery] = React.useState('');

  const filteredPagenames = React.useMemo(() => {
    if (!searchQuery.trim()) return pagenames;
    const query = searchQuery.toLowerCase();
    return pagenames.filter(
      (pn) =>
        pn.name.toLowerCase().includes(query) ||
        pn.id.toLowerCase().includes(query) ||
        pn.pattern.toLowerCase().includes(query)
    );
  }, [pagenames, searchQuery]);

  // Test which pagenames match the current URL
  const matchResults = React.useMemo(() => {
    if (!testUrl) return new Map<string, boolean>();
    const results = new Map<string, boolean>();
    pagenames.forEach((pn) => {
      try {
        let matches = false;
        switch (pn.type) {
          case 'exact':
            matches = testUrl === pn.pattern;
            break;
          case 'contains':
            matches = testUrl.includes(pn.pattern);
            break;
          case 'startsWith':
            matches = testUrl.startsWith(pn.pattern);
            break;
          case 'endsWith':
            matches = testUrl.endsWith(pn.pattern);
            break;
          case 'regexp':
            matches = new RegExp(pn.pattern).test(testUrl);
            break;
          default:
            matches = testUrl.includes(pn.pattern);
        }
        results.set(pn.id, matches);
      } catch {
        results.set(pn.id, false);
      }
    });
    return results;
  }, [pagenames, testUrl]);

  return (
    <Card className={cn('flex flex-col', className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Pagenames</CardTitle>
            <CardDescription>URL pattern matching rules</CardDescription>
          </div>
          {!readOnly && onAdd && (
            <Button size="sm" onClick={onAdd}>
              <Plus className="mr-2 h-4 w-4" />
              Add
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 pt-0">
        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search pagenames..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 w-full rounded-md border border-input bg-background pl-10 pr-4 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
        </div>

        {/* Test URL indicator */}
        {testUrl && (
          <div className="mb-4 rounded-md bg-muted p-2 text-xs">
            <span className="text-muted-foreground">Testing against: </span>
            <span className="font-mono truncate">{testUrl}</span>
          </div>
        )}

        {/* List */}
        <ScrollArea className="h-[400px]">
          {filteredPagenames.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Link className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <p className="text-sm text-muted-foreground">
                {searchQuery
                  ? 'No pagenames match your search'
                  : 'No pagename rules defined'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredPagenames.map((pagename) => (
                <PagenameItem
                  key={pagename.id}
                  pagename={pagename}
                  isSelected={selectedId === pagename.id}
                  matchesTestUrl={matchResults.get(pagename.id)}
                  showMatchStatus={!!testUrl}
                  onSelect={() => onSelect?.(pagename.id)}
                  onEdit={() => onEdit?.(pagename)}
                  onDelete={() => onDelete?.(pagename.id)}
                  onDuplicate={() => onDuplicate?.(pagename)}
                  onTest={() => onTest?.(pagename)}
                  readOnly={readOnly}
                />
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

interface PagenameItemProps {
  pagename: PagenameDefinition;
  isSelected: boolean;
  matchesTestUrl?: boolean;
  showMatchStatus: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onTest: () => void;
  readOnly: boolean;
}

function PagenameItem({
  pagename,
  isSelected,
  matchesTestUrl,
  showMatchStatus,
  onSelect,
  onEdit,
  onDelete,
  onDuplicate,
  onTest,
  readOnly,
}: PagenameItemProps): React.ReactElement {
  return (
    <div
      className={cn(
        'flex items-center justify-between rounded-lg border p-3 transition-colors cursor-pointer',
        isSelected
          ? 'border-primary bg-primary/5'
          : 'hover:bg-muted/50',
        showMatchStatus && matchesTestUrl && 'border-green-500 bg-green-500/5',
        showMatchStatus && matchesTestUrl === false && 'opacity-60'
      )}
      onClick={onSelect}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-medium truncate">{pagename.name}</span>
          {showMatchStatus && (
            <Tooltip delayDuration={0}>
              <TooltipTrigger>
                {matchesTestUrl ? (
                  <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                ) : (
                  <XCircle className="h-4 w-4 text-muted-foreground shrink-0" />
                )}
              </TooltipTrigger>
              <TooltipContent>
                {matchesTestUrl ? 'Matches test URL' : 'Does not match test URL'}
              </TooltipContent>
            </Tooltip>
          )}
        </div>
        <div className="mt-1 flex items-center gap-2">
          <code className="text-xs text-muted-foreground truncate font-mono bg-muted px-1 py-0.5 rounded">
            {pagename.pattern}
          </code>
          <Badge variant="outline" className="text-xs">
            {pagename.type}
          </Badge>
        </div>
      </div>

      {!readOnly && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button variant="ghost" size="icon" className="shrink-0 ml-2">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onTest}>
              <Link className="mr-2 h-4 w-4" />
              Test Pattern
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
  );
}
