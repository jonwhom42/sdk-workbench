'use client';

import * as React from 'react';
import {
  Play,
  Pause,
  Trash2,
  Download,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { EventStream } from './EventStream';
import { StateViewer, DEMO_SDK_DATA } from './StateViewer';
import { ConsoleLog, DEMO_CONSOLE_LOGS } from './ConsoleLog';
import { NetworkLog, DEMO_NETWORK_REQUESTS } from './NetworkLog';
import { StoryDebugger, DEMO_ACTIVE_DEBUG } from './StoryDebugger';
import { useDebugStore } from '@/store/debugStore';
import { useConfigStore, useWorkbenchStore } from '@/store';
import type { EventLogEntry } from '@/store/debugStore';

// Demo events for testing
const DEMO_EVENTS: EventLogEntry[] = [
  {
    id: 'evt-1',
    type: 'sdk:ready',
    timestamp: Date.now() - 5000,
    category: 'sdk',
    data: { version: '2.1.0', siteKey: 'demo-site' },
  },
  {
    id: 'evt-2',
    type: 'config:loaded',
    timestamp: Date.now() - 4500,
    category: 'config',
    data: { container: 'draft', version: '1.0.0' },
  },
  {
    id: 'evt-3',
    type: 'story:started',
    timestamp: Date.now() - 4000,
    category: 'story',
    data: { storyId: 'story-1', storyName: 'Homepage Survey' },
  },
  {
    id: 'evt-4',
    type: 'condition:evaluated',
    timestamp: Date.now() - 3500,
    category: 'story',
    data: { stepIndex: 0, type: 'checkUrl', passed: true },
  },
  {
    id: 'evt-5',
    type: 'condition:evaluated',
    timestamp: Date.now() - 3000,
    category: 'story',
    data: { stepIndex: 1, type: 'checkPageTime', passed: true },
  },
  {
    id: 'evt-6',
    type: 'story:blocked',
    timestamp: Date.now() - 2500,
    category: 'story',
    data: { storyId: 'story-1', reason: 'samplingRate not met' },
  },
  {
    id: 'evt-7',
    type: 'page:view',
    timestamp: Date.now() - 2000,
    category: 'custom',
    data: { pagename: 'Product Pages', url: '/products/widget' },
  },
  {
    id: 'evt-8',
    type: 'survey:error',
    timestamp: Date.now() - 1500,
    category: 'survey',
    data: { surveyId: 'missing-survey', error: '404 Not Found' },
  },
];

export function DebugPageContent(): React.ReactElement {
  const { currentSiteKey } = useWorkbenchStore();
  const { editedConfig } = useConfigStore();
  const {
    isRecording,
    events,
    networkRequests,
    consoleLogs,
    sdkData,
    lastStateUpdate,
    activeStoryDebug,
    storyHistory,
    activeTab,
    toggleRecording,
    clearAll,
    setActiveTab,
    startStoryDebug,
    completeStoryDebug,
    clearStoryDebug,
  } = useDebugStore();

  // Use demo data when not connected
  const isDemo = !currentSiteKey;
  const displayEvents = isDemo ? DEMO_EVENTS : events;
  const displayNetworkRequests = isDemo ? DEMO_NETWORK_REQUESTS : networkRequests;
  const displayConsoleLogs = isDemo ? DEMO_CONSOLE_LOGS : consoleLogs;
  const displaySdkData = isDemo ? DEMO_SDK_DATA : sdkData;
  const displayActiveDebug = isDemo ? DEMO_ACTIVE_DEBUG : activeStoryDebug;

  const stories = editedConfig?.stories || [];

  const handleStartDebug = (storyId: string): void => {
    const story = stories.find((s) => s.id === storyId);
    if (story) {
      startStoryDebug(storyId, story.name);
    }
  };

  const handleExport = (): void => {
    const exportData = {
      events: displayEvents,
      networkRequests: displayNetworkRequests,
      consoleLogs: displayConsoleLogs,
      sdkData: displaySdkData,
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sdk-debug-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b px-6 py-4">
        <div>
          <h1 className="text-2xl font-bold">Live Debug</h1>
          <p className="text-muted-foreground">
            Monitor SDK events and state in real-time
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={isRecording ? 'destructive' : 'default'}
            onClick={toggleRecording}
          >
            {isRecording ? (
              <>
                <Pause className="mr-2 h-4 w-4" />
                Stop Recording
              </>
            ) : (
              <>
                <Play className="mr-2 h-4 w-4" />
                Start Recording
              </>
            )}
          </Button>
          <Button variant="outline" size="icon" onClick={clearAll}>
            <Trash2 className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={handleExport}>
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Demo mode banner */}
      {isDemo && (
        <div className="flex items-center gap-2 border-b bg-yellow-500/10 px-6 py-2">
          <AlertCircle className="h-4 w-4 text-yellow-500" />
          <p className="text-sm">
            <span className="font-medium">Demo Mode:</span> Showing sample debug data.
            Connect to a page with the SDK for live debugging.
          </p>
        </div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as typeof activeTab)}
          className="w-full"
        >
          <TabsList>
            <TabsTrigger value="events">
              Events ({displayEvents.length})
            </TabsTrigger>
            <TabsTrigger value="state">State</TabsTrigger>
            <TabsTrigger value="network">
              Network ({displayNetworkRequests.length})
            </TabsTrigger>
            <TabsTrigger value="console">
              Console ({displayConsoleLogs.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="events" className="mt-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <EventStream
                events={displayEvents}
                isRecording={isRecording}
                className="lg:col-span-1"
              />
              <StoryDebugger
                stories={stories}
                activeDebug={displayActiveDebug}
                debugHistory={storyHistory}
                onStartDebug={handleStartDebug}
                onStopDebug={completeStoryDebug}
                onResetDebug={clearStoryDebug}
                className="lg:col-span-1"
              />
            </div>
          </TabsContent>

          <TabsContent value="state" className="mt-6">
            <StateViewer
              sdkData={displaySdkData}
              lastUpdate={lastStateUpdate}
              onRefresh={() => console.log('Refresh state')}
            />
          </TabsContent>

          <TabsContent value="network" className="mt-6">
            <NetworkLog
              requests={displayNetworkRequests}
              isRecording={isRecording}
            />
          </TabsContent>

          <TabsContent value="console" className="mt-6">
            <ConsoleLog
              logs={displayConsoleLogs}
              isRecording={isRecording}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
