'use client';

import * as React from 'react';
import {
  Plus,
  Search,
  Filter,
  Grid,
  List as ListIcon,
  BookOpen,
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
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { StoryCard } from './StoryCard';
import type { Story } from '@workbench/types';

type ViewMode = 'grid' | 'list';
type StoryFilter = 'all' | 'enabled' | 'disabled' | 'sandbox';

interface StoryListProps {
  stories: Story[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  onAdd?: () => void;
  onEdit?: (story: Story) => void;
  onDelete?: (id: string) => void;
  onDuplicate?: (story: Story) => void;
  onToggleEnabled?: (id: string) => void;
  onPreview?: (story: Story) => void;
  className?: string;
  readOnly?: boolean;
}

export function StoryList({
  stories,
  selectedId,
  onSelect,
  onAdd,
  onEdit,
  onDelete,
  onDuplicate,
  onToggleEnabled,
  onPreview,
  className,
  readOnly = false,
}: StoryListProps): React.ReactElement {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [viewMode, setViewMode] = React.useState<ViewMode>('grid');
  const [filter, setFilter] = React.useState<StoryFilter>('all');
  const [selectedTags, setSelectedTags] = React.useState<string[]>([]);

  // Get all unique tags from stories
  const allTags = React.useMemo(() => {
    const tags = new Set<string>();
    stories.forEach((story) => {
      story.tags?.forEach((tag) => tags.add(tag));
    });
    return Array.from(tags).sort();
  }, [stories]);

  // Filter stories based on search, filter, and tags
  const filteredStories = React.useMemo(() => {
    return stories.filter((story) => {
      // Search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          story.name.toLowerCase().includes(query) ||
          story.id.toLowerCase().includes(query) ||
          story.description?.toLowerCase().includes(query) ||
          story.tags?.some((tag) => tag.toLowerCase().includes(query));
        if (!matchesSearch) return false;
      }

      // Status filter
      switch (filter) {
        case 'enabled':
          if (!story.enabled) return false;
          break;
        case 'disabled':
          if (story.enabled) return false;
          break;
        case 'sandbox':
          if (!story._sandbox) return false;
          break;
      }

      // Tag filter
      if (selectedTags.length > 0) {
        if (!story.tags?.some((tag) => selectedTags.includes(tag))) {
          return false;
        }
      }

      return true;
    });
  }, [stories, searchQuery, filter, selectedTags]);

  const toggleTag = (tag: string): void => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const clearFilters = (): void => {
    setSearchQuery('');
    setFilter('all');
    setSelectedTags([]);
  };

  const hasActiveFilters = searchQuery || filter !== 'all' || selectedTags.length > 0;

  return (
    <Card className={cn('flex flex-col', className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Stories</CardTitle>
            <CardDescription>
              {filteredStories.length} of {stories.length} stories
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {/* View mode toggle */}
            <div className="flex border rounded-md">
              <Button
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                size="icon"
                className="h-8 w-8 rounded-r-none"
                onClick={() => setViewMode('grid')}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                size="icon"
                className="h-8 w-8 rounded-l-none"
                onClick={() => setViewMode('list')}
              >
                <ListIcon className="h-4 w-4" />
              </Button>
            </div>

            {!readOnly && onAdd && (
              <Button size="sm" onClick={onAdd}>
                <Plus className="mr-2 h-4 w-4" />
                Add Story
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 pt-0">
        {/* Search and Filters */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search stories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 w-full rounded-md border border-input bg-background pl-10 pr-4 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            />
          </div>

          {/* Status filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Filter className="mr-2 h-4 w-4" />
                {filter === 'all' ? 'All' : filter.charAt(0).toUpperCase() + filter.slice(1)}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Filter by status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={filter === 'all'}
                onCheckedChange={() => setFilter('all')}
              >
                All stories
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={filter === 'enabled'}
                onCheckedChange={() => setFilter('enabled')}
              >
                Enabled only
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={filter === 'disabled'}
                onCheckedChange={() => setFilter('disabled')}
              >
                Disabled only
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={filter === 'sandbox'}
                onCheckedChange={() => setFilter('sandbox')}
              >
                Sandbox only
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Tags filter */}
          {allTags.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  Tags
                  {selectedTags.length > 0 && (
                    <Badge variant="secondary" className="ml-2">
                      {selectedTags.length}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Filter by tags</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {allTags.map((tag) => (
                  <DropdownMenuCheckboxItem
                    key={tag}
                    checked={selectedTags.includes(tag)}
                    onCheckedChange={() => toggleTag(tag)}
                  >
                    {tag}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Clear filters */}
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>

        {/* Stories grid/list */}
        <ScrollArea className="h-[500px]">
          {filteredStories.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <BookOpen className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <p className="text-sm text-muted-foreground">
                {hasActiveFilters
                  ? 'No stories match your filters'
                  : 'No stories defined'}
              </p>
              {hasActiveFilters && (
                <Button
                  variant="link"
                  size="sm"
                  className="mt-2"
                  onClick={clearFilters}
                >
                  Clear filters
                </Button>
              )}
            </div>
          ) : (
            <div
              className={cn(
                viewMode === 'grid'
                  ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3'
                  : 'space-y-2'
              )}
            >
              {filteredStories.map((story) => (
                <StoryCard
                  key={story.id}
                  story={story}
                  isSelected={selectedId === story.id}
                  onSelect={() => onSelect?.(story.id)}
                  onEdit={() => onEdit?.(story)}
                  onDelete={() => onDelete?.(story.id)}
                  onDuplicate={() => onDuplicate?.(story)}
                  onToggleEnabled={() => onToggleEnabled?.(story.id)}
                  onPreview={() => onPreview?.(story)}
                  readOnly={readOnly}
                  className={viewMode === 'list' ? 'flex-row' : ''}
                />
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
