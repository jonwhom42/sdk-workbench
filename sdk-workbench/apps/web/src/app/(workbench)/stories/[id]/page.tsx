'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowLeft, Play, Save, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface StoryDetailPageProps {
  params: {
    id: string;
  };
}

export default function StoryDetailPage({
  params,
}: StoryDetailPageProps): React.ReactElement {
  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b px-6 py-4">
        <div className="flex items-center gap-4">
          <Link href="/stories">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-bold">Story: {params.id}</h1>
            <p className="text-sm text-muted-foreground">
              Edit and test this story
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Play className="mr-2 h-4 w-4" />
            Test
          </Button>
          <Button>
            <Save className="mr-2 h-4 w-4" />
            Save
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Duplicate</DropdownMenuItem>
              <DropdownMenuItem>Export</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive">
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        <Tabs defaultValue="editor" className="w-full">
          <TabsList>
            <TabsTrigger value="editor">Visual Editor</TabsTrigger>
            <TabsTrigger value="json">JSON</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>

          <TabsContent value="editor" className="mt-6">
            <div className="rounded-lg border bg-card p-6">
              <h2 className="mb-4 text-lg font-semibold">Story Steps</h2>
              <p className="text-sm text-muted-foreground">
                Visual story editor coming soon. Add conditions and actions to
                build your story flow.
              </p>
            </div>
          </TabsContent>

          <TabsContent value="json" className="mt-6">
            <div className="rounded-lg border bg-card p-6">
              <h2 className="mb-4 text-lg font-semibold">JSON View</h2>
              <pre className="overflow-auto rounded-md bg-muted p-4 text-sm">
                {JSON.stringify(
                  {
                    id: params.id,
                    name: 'Example Story',
                    enabled: true,
                    steps: [],
                  },
                  null,
                  2
                )}
              </pre>
            </div>
          </TabsContent>

          <TabsContent value="history" className="mt-6">
            <div className="rounded-lg border bg-card p-6">
              <h2 className="mb-4 text-lg font-semibold">Change History</h2>
              <p className="text-sm text-muted-foreground">
                No changes recorded yet.
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
