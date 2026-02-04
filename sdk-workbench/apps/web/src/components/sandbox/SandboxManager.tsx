'use client';

import * as React from 'react';
import {
  Plus,
  Box,
  Trash2,
  Clock,
  User,
  GitBranch,
  ArrowRight,
  Loader2,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

export interface Sandbox {
  id: string;
  name: string;
  siteKey: string;
  forkedFrom: string;
  forkedAt: number;
  owner: string;
  expiresAt?: number;
  storyCount: number;
  hasChanges: boolean;
}

interface SandboxManagerProps {
  sandboxes: Sandbox[];
  currentSandboxId?: string | null;
  onSelect: (id: string) => void;
  onCreate: (name: string, forkFrom: string) => void;
  onDelete: (id: string) => void;
  onPromote: (id: string) => void;
  isCreating?: boolean;
  className?: string;
}

export function SandboxManager({
  sandboxes,
  currentSandboxId,
  onSelect,
  onCreate,
  onDelete,
  onPromote,
  isCreating = false,
  className,
}: SandboxManagerProps): React.ReactElement {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = React.useState(false);
  const [newSandboxName, setNewSandboxName] = React.useState('');
  const [forkSource, setForkSource] = React.useState('draft');

  const handleCreate = (): void => {
    if (newSandboxName.trim()) {
      onCreate(newSandboxName.trim(), forkSource);
      setNewSandboxName('');
      setIsCreateDialogOpen(false);
    }
  };

  return (
    <Card className={cn('flex flex-col', className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Sandboxes</CardTitle>
            <CardDescription>
              Personal testing environments
            </CardDescription>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-2 h-4 w-4" />
                New Sandbox
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Sandbox</DialogTitle>
                <DialogDescription>
                  Create a personal sandbox environment to test configuration changes.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Sandbox Name
                  </label>
                  <input
                    type="text"
                    value={newSandboxName}
                    onChange={(e) => setNewSandboxName(e.target.value)}
                    placeholder="My Test Sandbox"
                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Fork From
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setForkSource('live')}
                      className={cn(
                        'flex-1 px-4 py-2 rounded-md border text-sm transition-colors',
                        forkSource === 'live'
                          ? 'border-primary bg-primary/5 text-primary'
                          : 'border-border hover:bg-muted'
                      )}
                    >
                      Live
                    </button>
                    <button
                      type="button"
                      onClick={() => setForkSource('draft')}
                      className={cn(
                        'flex-1 px-4 py-2 rounded-md border text-sm transition-colors',
                        forkSource === 'draft'
                          ? 'border-primary bg-primary/5 text-primary'
                          : 'border-border hover:bg-muted'
                      )}
                    >
                      Draft
                    </button>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreate} disabled={!newSandboxName.trim() || isCreating}>
                  {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Sandbox
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>

      <CardContent className="flex-1 pt-0">
        <ScrollArea className="h-[400px]">
          {sandboxes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Box className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <p className="text-sm text-muted-foreground mb-4">
                No sandboxes yet. Create one to start testing.
              </p>
              <Button size="sm" onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Sandbox
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {sandboxes.map((sandbox) => (
                <SandboxItem
                  key={sandbox.id}
                  sandbox={sandbox}
                  isSelected={currentSandboxId === sandbox.id}
                  onSelect={() => onSelect(sandbox.id)}
                  onDelete={() => onDelete(sandbox.id)}
                  onPromote={() => onPromote(sandbox.id)}
                />
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

interface SandboxItemProps {
  sandbox: Sandbox;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onPromote: () => void;
}

function SandboxItem({
  sandbox,
  isSelected,
  onSelect,
  onDelete,
  onPromote,
}: SandboxItemProps): React.ReactElement {
  const isExpired = sandbox.expiresAt ? sandbox.expiresAt < Date.now() : false;
  const expiresIn = sandbox.expiresAt
    ? formatTimeRemaining(sandbox.expiresAt - Date.now())
    : null;

  return (
    <div
      className={cn(
        'rounded-lg border p-4 transition-colors cursor-pointer',
        isSelected
          ? 'border-primary bg-primary/5'
          : 'hover:bg-muted/50',
        isExpired && 'opacity-50'
      )}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-medium truncate">{sandbox.name}</span>
            {sandbox.hasChanges && (
              <Badge variant="secondary" className="text-xs">
                Modified
              </Badge>
            )}
            {isExpired && (
              <Badge variant="destructive" className="text-xs">
                Expired
              </Badge>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <GitBranch className="h-3 w-3" />
              from {sandbox.forkedFrom}
            </span>
            <span className="flex items-center gap-1">
              <User className="h-3 w-3" />
              {sandbox.owner}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {new Date(sandbox.forkedAt).toLocaleDateString()}
            </span>
          </div>

          {expiresIn && !isExpired && (
            <p className="mt-2 text-xs text-yellow-600">
              Expires in {expiresIn}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <Button
            variant="ghost"
            size="sm"
            onClick={onPromote}
            disabled={isExpired}
          >
            <ArrowRight className="mr-1 h-4 w-4" />
            Promote
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-destructive hover:text-destructive"
            onClick={onDelete}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-4 text-sm">
        <span className="text-muted-foreground">
          {sandbox.storyCount} {sandbox.storyCount === 1 ? 'story' : 'stories'}
        </span>
      </div>
    </div>
  );
}

function formatTimeRemaining(ms: number): string {
  if (ms <= 0) return 'expired';

  const hours = Math.floor(ms / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return `${days} day${days !== 1 ? 's' : ''}`;
  }
  if (hours > 0) {
    return `${hours} hour${hours !== 1 ? 's' : ''}`;
  }

  const minutes = Math.floor(ms / (1000 * 60));
  return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
}

// Demo sandboxes for testing
export const DEMO_SANDBOXES: Sandbox[] = [
  {
    id: 'sandbox-1',
    name: 'Homepage Survey Test',
    siteKey: 'demo-site',
    forkedFrom: 'draft',
    forkedAt: Date.now() - 2 * 24 * 60 * 60 * 1000, // 2 days ago
    owner: 'john.doe@example.com',
    expiresAt: Date.now() + 5 * 24 * 60 * 60 * 1000, // 5 days from now
    storyCount: 3,
    hasChanges: true,
  },
  {
    id: 'sandbox-2',
    name: 'Exit Intent Experiment',
    siteKey: 'demo-site',
    forkedFrom: 'live',
    forkedAt: Date.now() - 7 * 24 * 60 * 60 * 1000, // 7 days ago
    owner: 'john.doe@example.com',
    expiresAt: Date.now() + 1 * 24 * 60 * 60 * 1000, // 1 day from now
    storyCount: 2,
    hasChanges: false,
  },
  {
    id: 'sandbox-3',
    name: 'Mobile Survey Testing',
    siteKey: 'demo-site',
    forkedFrom: 'draft',
    forkedAt: Date.now() - 14 * 24 * 60 * 60 * 1000, // 14 days ago
    owner: 'jane.smith@example.com',
    storyCount: 5,
    hasChanges: true,
  },
];
