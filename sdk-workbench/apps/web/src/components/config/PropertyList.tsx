'use client';

import * as React from 'react';
import {
  Plus,
  Search,
  MoreVertical,
  Edit,
  Trash2,
  Copy,
  FileText,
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
import type { PropertyDefinition } from '@workbench/types';

interface PropertyListProps {
  properties: PropertyDefinition[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  onAdd?: () => void;
  onEdit?: (property: PropertyDefinition) => void;
  onDelete?: (id: string) => void;
  onDuplicate?: (property: PropertyDefinition) => void;
  className?: string;
  readOnly?: boolean;
}

export function PropertyList({
  properties,
  selectedId,
  onSelect,
  onAdd,
  onEdit,
  onDelete,
  onDuplicate,
  className,
  readOnly = false,
}: PropertyListProps): React.ReactElement {
  const [searchQuery, setSearchQuery] = React.useState('');

  const filteredProperties = React.useMemo(() => {
    if (!searchQuery.trim()) return properties;
    const query = searchQuery.toLowerCase();
    return properties.filter(
      (prop) =>
        prop.name.toLowerCase().includes(query) ||
        prop.id.toLowerCase().includes(query) ||
        (prop.description?.toLowerCase().includes(query) ?? false)
    );
  }, [properties, searchQuery]);

  return (
    <Card className={cn('flex flex-col', className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Properties</CardTitle>
            <CardDescription>
              Custom page properties (CPPs)
            </CardDescription>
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
            placeholder="Search properties..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 w-full rounded-md border border-input bg-background pl-10 pr-4 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
        </div>

        {/* List */}
        <ScrollArea className="h-[400px]">
          {filteredProperties.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <FileText className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <p className="text-sm text-muted-foreground">
                {searchQuery ? 'No properties match your search' : 'No properties defined'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredProperties.map((property) => (
                <PropertyItem
                  key={property.id}
                  property={property}
                  isSelected={selectedId === property.id}
                  onSelect={() => onSelect?.(property.id)}
                  onEdit={() => onEdit?.(property)}
                  onDelete={() => onDelete?.(property.id)}
                  onDuplicate={() => onDuplicate?.(property)}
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

interface PropertyItemProps {
  property: PropertyDefinition;
  isSelected: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  readOnly: boolean;
}

function PropertyItem({
  property,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
  onDuplicate,
  readOnly,
}: PropertyItemProps): React.ReactElement {
  return (
    <div
      className={cn(
        'flex items-center justify-between rounded-lg border p-3 transition-colors cursor-pointer',
        isSelected
          ? 'border-primary bg-primary/5'
          : 'hover:bg-muted/50'
      )}
      onClick={onSelect}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-medium truncate">{property.name}</span>
          <Badge variant="outline" className="shrink-0">
            {property.type}
          </Badge>
        </div>
        {property.description && (
          <p className="mt-1 text-xs text-muted-foreground truncate">
            {property.description}
          </p>
        )}
      </div>

      {!readOnly && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button variant="ghost" size="icon" className="shrink-0 ml-2">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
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
