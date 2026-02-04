'use client';

import * as React from 'react';
import {
  AlertCircle,
  Box,
  GitBranch,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { SandboxManager, DEMO_SANDBOXES } from './SandboxManager';
import type { Sandbox } from './SandboxManager';
import { useWorkbenchStore, useConfigStore } from '@/store';

export function SandboxPageContent(): React.ReactElement {
  const { currentSiteKey, currentContainer, selectContainer } = useWorkbenchStore();
  const { editedConfig } = useConfigStore();
  const [sandboxes, setSandboxes] = React.useState<Sandbox[]>(DEMO_SANDBOXES);
  const [selectedSandboxId, setSelectedSandboxId] = React.useState<string | null>(null);

  const isDemo = !currentSiteKey;
  const selectedSandbox = selectedSandboxId
    ? sandboxes.find((s) => s.id === selectedSandboxId)
    : null;

  const handleCreateSandbox = (name: string, forkFrom: string): void => {
    const newSandbox: Sandbox = {
      id: `sandbox-${Date.now()}`,
      name,
      siteKey: currentSiteKey || 'demo-site',
      forkedFrom: forkFrom,
      forkedAt: Date.now(),
      owner: 'current-user@example.com',
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
      storyCount: editedConfig?.stories.length || 0,
      hasChanges: false,
    };
    setSandboxes((prev) => [newSandbox, ...prev]);
    setSelectedSandboxId(newSandbox.id);
  };

  const handleDeleteSandbox = (id: string): void => {
    setSandboxes((prev) => prev.filter((s) => s.id !== id));
    if (selectedSandboxId === id) {
      setSelectedSandboxId(null);
    }
  };

  const handlePromoteSandbox = (id: string): void => {
    // In real app, this would promote changes to draft
    console.log('Promote sandbox:', id);
  };

  const handleSwitchToSandbox = (id: string): void => {
    setSelectedSandboxId(id);
    selectContainer(`sandbox-${id}`);
  };

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Sandbox</h1>
        <p className="text-muted-foreground">
          Create personal testing environments for safe experimentation
        </p>
      </div>

      {isDemo && (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-yellow-500/50 bg-yellow-500/10 p-4">
          <AlertCircle className="h-5 w-5 text-yellow-500" />
          <p className="text-sm">
            <span className="font-medium">Demo Mode:</span> Showing sample sandboxes.
            {!currentSiteKey && ' Select a site to manage real sandboxes.'}
          </p>
        </div>
      )}

      {/* Container Status */}
      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Current Environment</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Badge
                  variant={currentContainer === 'live' ? 'default' : 'secondary'}
                  className="cursor-pointer"
                  onClick={() => selectContainer('live')}
                >
                  Live
                </Badge>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
                <Badge
                  variant={currentContainer === 'draft' ? 'default' : 'secondary'}
                  className="cursor-pointer"
                  onClick={() => selectContainer('draft')}
                >
                  Draft
                </Badge>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
                <Badge
                  variant={currentContainer?.startsWith('sandbox') ? 'default' : 'secondary'}
                >
                  Sandbox
                </Badge>
              </div>

              {currentContainer && (
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                  <span>
                    Active: <span className="font-medium">{currentContainer}</span>
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => selectContainer('live')}
                disabled={currentContainer === 'live'}
              >
                Switch to Live
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => selectContainer('draft')}
                disabled={currentContainer === 'draft'}
              >
                Switch to Draft
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Sandbox List */}
        <SandboxManager
          sandboxes={sandboxes}
          currentSandboxId={selectedSandboxId}
          onSelect={setSelectedSandboxId}
          onCreate={handleCreateSandbox}
          onDelete={handleDeleteSandbox}
          onPromote={handlePromoteSandbox}
        />

        {/* Selected Sandbox Details */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Sandbox Details</CardTitle>
            <CardDescription>
              View and manage the selected sandbox
            </CardDescription>
          </CardHeader>
          <CardContent>
            {selectedSandbox ? (
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Name</span>
                    <span className="font-medium">{selectedSandbox.name}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">ID</span>
                    <span className="font-mono text-xs">{selectedSandbox.id}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Forked From</span>
                    <Badge variant="outline">{selectedSandbox.forkedFrom}</Badge>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Owner</span>
                    <span>{selectedSandbox.owner}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Created</span>
                    <span>{new Date(selectedSandbox.forkedAt).toLocaleString()}</span>
                  </div>
                  {selectedSandbox.expiresAt && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Expires</span>
                      <span>{new Date(selectedSandbox.expiresAt).toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Stories</span>
                    <span>{selectedSandbox.storyCount}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Status</span>
                    <Badge variant={selectedSandbox.hasChanges ? 'secondary' : 'default'}>
                      {selectedSandbox.hasChanges ? 'Modified' : 'Clean'}
                    </Badge>
                  </div>
                </div>

                <div className="pt-4 border-t space-y-2">
                  <Button
                    className="w-full"
                    onClick={() => handleSwitchToSandbox(selectedSandbox.id)}
                  >
                    <Box className="mr-2 h-4 w-4" />
                    Switch to This Sandbox
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => handlePromoteSandbox(selectedSandbox.id)}
                  >
                    <GitBranch className="mr-2 h-4 w-4" />
                    Promote Changes to Draft
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Box className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-sm text-muted-foreground">
                  Select a sandbox to view details
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
