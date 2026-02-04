'use client';

import * as React from 'react';
import {
  Search,
  Play,
  MessageSquare,
  MoreVertical,
  Eye,
  Copy,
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
import type { SurveyMode } from '@workbench/types';

export interface Survey {
  id: string;
  name: string;
  type: 'modal' | 'invite' | 'embedded' | 'badge';
  questionCount: number;
  status: 'active' | 'draft' | 'archived';
  lastModified: number;
  responses?: number;
}

interface SurveyListProps {
  surveys: Survey[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  onPreview?: (survey: Survey, mode: SurveyMode) => void;
  onCopyId?: (id: string) => void;
  className?: string;
}

export function SurveyList({
  surveys,
  selectedId,
  onSelect,
  onPreview,
  onCopyId,
  className,
}: SurveyListProps): React.ReactElement {
  const [searchQuery, setSearchQuery] = React.useState('');

  const filteredSurveys = React.useMemo(() => {
    if (!searchQuery.trim()) return surveys;
    const query = searchQuery.toLowerCase();
    return surveys.filter(
      (survey) =>
        survey.name.toLowerCase().includes(query) ||
        survey.id.toLowerCase().includes(query)
    );
  }, [surveys, searchQuery]);

  return (
    <Card className={cn('flex flex-col', className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Surveys</CardTitle>
            <CardDescription>
              Available surveys for testing
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 pt-0">
        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search surveys..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 w-full rounded-md border border-input bg-background pl-10 pr-4 text-sm"
          />
        </div>

        {/* List */}
        <ScrollArea className="h-[400px]">
          {filteredSurveys.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <MessageSquare className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <p className="text-sm text-muted-foreground">
                {searchQuery ? 'No surveys match your search' : 'No surveys available'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredSurveys.map((survey) => (
                <SurveyItem
                  key={survey.id}
                  survey={survey}
                  isSelected={selectedId === survey.id}
                  onSelect={() => onSelect?.(survey.id)}
                  onPreview={(mode) => onPreview?.(survey, mode)}
                  onCopyId={() => onCopyId?.(survey.id)}
                />
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

interface SurveyItemProps {
  survey: Survey;
  isSelected: boolean;
  onSelect: () => void;
  onPreview: (mode: SurveyMode) => void;
  onCopyId: () => void;
}

function SurveyItem({
  survey,
  isSelected,
  onSelect,
  onPreview,
  onCopyId,
}: SurveyItemProps): React.ReactElement {
  return (
    <div
      className={cn(
        'flex items-center justify-between rounded-lg border p-3 transition-colors cursor-pointer',
        isSelected ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
      )}
      onClick={onSelect}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-medium truncate">{survey.name}</span>
          <Badge
            variant={survey.status === 'active' ? 'default' : 'secondary'}
            className="text-xs"
          >
            {survey.status}
          </Badge>
        </div>
        <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
          <span>{survey.questionCount} questions</span>
          <span>•</span>
          <span>{survey.type}</span>
          {survey.responses !== undefined && (
            <>
              <span>•</span>
              <span>{survey.responses} responses</span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onPreview('modal')}
        >
          <Play className="mr-1 h-4 w-4" />
          Preview
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onPreview('modal')}>
              <Eye className="mr-2 h-4 w-4" />
              Preview as Modal
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onPreview('invite')}>
              <Eye className="mr-2 h-4 w-4" />
              Preview as Invite
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onPreview('embedded')}>
              <Eye className="mr-2 h-4 w-4" />
              Preview as Embedded
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onPreview('badge')}>
              <Eye className="mr-2 h-4 w-4" />
              Preview as Badge
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onCopyId}>
              <Copy className="mr-2 h-4 w-4" />
              Copy Survey ID
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

// Demo surveys for testing
export const DEMO_SURVEYS: Survey[] = [
  {
    id: 'survey-homepage',
    name: 'Homepage Feedback',
    type: 'modal',
    questionCount: 5,
    status: 'active',
    lastModified: Date.now() - 2 * 24 * 60 * 60 * 1000,
    responses: 1234,
  },
  {
    id: 'survey-exit',
    name: 'Exit Intent Survey',
    type: 'invite',
    questionCount: 3,
    status: 'active',
    lastModified: Date.now() - 5 * 24 * 60 * 60 * 1000,
    responses: 567,
  },
  {
    id: 'survey-product',
    name: 'Product Feedback',
    type: 'embedded',
    questionCount: 8,
    status: 'active',
    lastModified: Date.now() - 1 * 24 * 60 * 60 * 1000,
    responses: 890,
  },
  {
    id: 'survey-nps',
    name: 'NPS Survey',
    type: 'badge',
    questionCount: 2,
    status: 'active',
    lastModified: Date.now() - 10 * 24 * 60 * 60 * 1000,
    responses: 2341,
  },
  {
    id: 'survey-checkout',
    name: 'Checkout Experience',
    type: 'modal',
    questionCount: 6,
    status: 'draft',
    lastModified: Date.now() - 3 * 24 * 60 * 60 * 1000,
  },
];
