'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

export default function SettingsPage(): React.ReactElement {
  const { theme, setTheme } = useTheme();

  return (
    <div className="container mx-auto max-w-3xl p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground">
          Configure SDK Workbench preferences
        </p>
      </div>

      <div className="space-y-6">
        {/* Appearance */}
        <div className="rounded-lg border bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold">Appearance</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Theme</p>
                <p className="text-sm text-muted-foreground">
                  Select your preferred color theme
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant={theme === 'light' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setTheme('light')}
                >
                  Light
                </Button>
                <Button
                  variant={theme === 'dark' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setTheme('dark')}
                >
                  Dark
                </Button>
                <Button
                  variant={theme === 'system' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setTheme('system')}
                >
                  System
                </Button>
              </div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Editor */}
        <div className="rounded-lg border bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold">Editor</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Auto-save</p>
                <p className="text-sm text-muted-foreground">
                  Automatically save changes as you edit
                </p>
              </div>
              <Button variant="outline" size="sm">
                Enabled
              </Button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">JSON Formatting</p>
                <p className="text-sm text-muted-foreground">
                  Pretty-print JSON with indentation
                </p>
              </div>
              <Button variant="outline" size="sm">
                2 spaces
              </Button>
            </div>
          </div>
        </div>

        <Separator />

        {/* SDK Connection */}
        <div className="rounded-lg border bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold">SDK Connection</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Connection Mode</p>
                <p className="text-sm text-muted-foreground">
                  How to connect to the SDK
                </p>
              </div>
              <Button variant="outline" size="sm">
                Mock
              </Button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Network Interception</p>
                <p className="text-sm text-muted-foreground">
                  Intercept SDK network requests
                </p>
              </div>
              <Button variant="outline" size="sm">
                Disabled
              </Button>
            </div>
          </div>
        </div>

        <Separator />

        {/* Data Management */}
        <div className="rounded-lg border bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold">Data Management</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Clear Local Data</p>
                <p className="text-sm text-muted-foreground">
                  Remove all locally stored configurations and settings
                </p>
              </div>
              <Button variant="destructive" size="sm">
                Clear Data
              </Button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Export All Data</p>
                <p className="text-sm text-muted-foreground">
                  Download a backup of all your data
                </p>
              </div>
              <Button variant="outline" size="sm">
                Export
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
