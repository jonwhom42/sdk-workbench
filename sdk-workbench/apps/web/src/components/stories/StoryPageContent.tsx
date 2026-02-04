'use client';

import * as React from 'react';
import { AlertCircle } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StoryList } from './StoryList';
import { StoryFlowCanvas } from './StoryFlowCanvas';
import { StepEditor } from './StepEditor';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useConfigStore, useWorkbenchStore } from '@/store';
import type { Story } from '@workbench/types';

// Demo stories for when no site is selected
const DEMO_STORIES: Story[] = [
  {
    id: 'story-1',
    name: 'Homepage Survey',
    enabled: true,
    description: 'Show survey to visitors after 30 seconds on homepage',
    tags: ['survey', 'homepage'],
    repeatAfter: 'session',
    steps: [
      {
        type: 'checkUrl',
        comparator: 'is',
        value: '/',
      },
      {
        type: 'checkPageTime',
        comparator: 'greaterOrEqual',
        value: 30000,
      },
      {
        type: 'samplingRate',
        value: 25,
      },
      {
        type: 'showModalSurvey',
        surveyId: 'homepage-feedback',
        options: { position: 'center' },
      },
    ],
  },
  {
    id: 'story-2',
    name: 'Exit Intent Survey',
    enabled: true,
    description: 'Capture feedback when users are about to leave',
    tags: ['survey', 'exit-intent'],
    repeatAfter: { type: 'days', value: 7 },
    steps: [
      {
        type: 'checkDevice',
        comparator: 'is',
        value: 'desktop',
      },
      {
        type: 'demand',
        event: 'exitIntent',
        timeout: 60000,
      },
      {
        type: 'surveyShown',
        comparator: 'isNot',
        value: true,
      },
      {
        type: 'showInvite',
        surveyId: 'exit-survey',
        inviteConfig: {
          title: 'Before you go...',
          message: 'Would you like to share your feedback?',
          acceptText: 'Sure!',
          declineText: 'No thanks',
        },
      },
    ],
  },
  {
    id: 'story-3',
    name: 'Checkout Abandonment Recording',
    enabled: false,
    description: 'Record sessions of users who abandon checkout',
    tags: ['recording', 'checkout'],
    repeatAfter: 'never',
    steps: [
      {
        type: 'checkUrl',
        comparator: 'contains',
        value: '/checkout',
      },
      {
        type: 'checkProperty',
        property: 'cartValue',
        comparator: 'greater',
        value: 50,
      },
      {
        type: 'startSessionRecording',
        options: {
          maskInputs: true,
          maskSelectors: ['.card-number', '.cvv'],
        },
      },
    ],
  },
  {
    id: 'story-4',
    name: 'Product Page Badge',
    enabled: true,
    description: 'Show feedback badge on product pages',
    tags: ['badge', 'product'],
    repeatAfter: 'always',
    _sandbox: true,
    steps: [
      {
        type: 'checkUrl',
        comparator: 'regexp',
        value: '/products/[a-z0-9-]+$',
      },
      {
        type: 'showBadge',
        surveyId: 'product-feedback',
        badgeConfig: {
          text: 'Feedback?',
          position: 'bottom-right',
          pulseAnimation: true,
        },
      },
    ],
  },
  {
    id: 'story-5',
    name: 'Mobile App Promotion',
    enabled: true,
    description: 'Promote mobile app to mobile users',
    tags: ['mobile', 'promotion'],
    repeatAfter: { type: 'sessions', value: 3 },
    steps: [
      {
        type: 'checkDevice',
        comparator: 'in',
        value: ['mobile', 'tablet'],
      },
      {
        type: 'checkCookie',
        cookie: 'app_installed',
        comparator: 'notExist',
      },
      {
        type: 'checkPageViews',
        comparator: 'greaterOrEqual',
        value: 3,
        scope: 'session',
      },
      {
        type: 'showModalSurvey',
        surveyId: 'app-promotion',
      },
    ],
  },
];

export function StoryPageContent(): React.ReactElement {
  const { currentSiteKey } = useWorkbenchStore();
  const { editedConfig, selectedStoryId, selectStory } = useConfigStore();

  const [selectedStepIndex, setSelectedStepIndex] = React.useState<number | null>(null);

  // Use demo stories if no real config loaded
  const stories = editedConfig?.stories || DEMO_STORIES;
  const isDemo = !editedConfig;

  // Find selected story
  const selectedStory = selectedStoryId
    ? stories.find((s) => s.id === selectedStoryId)
    : null;

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Stories</h1>
        <p className="text-muted-foreground">
          Configure rules engine stories with conditions and actions
        </p>
      </div>

      {isDemo && (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-yellow-500/50 bg-yellow-500/10 p-4">
          <AlertCircle className="h-5 w-5 text-yellow-500" />
          <p className="text-sm">
            <span className="font-medium">Demo Mode:</span> Showing sample stories.
            {!currentSiteKey && ' Select a site to view real story data.'}
          </p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Stories List */}
        <div>
          <StoryList
            stories={stories}
            selectedId={selectedStoryId}
            onSelect={selectStory}
            onAdd={() => console.log('Add story')}
            onEdit={(story) => console.log('Edit story', story)}
            onDelete={(id) => console.log('Delete story', id)}
            onDuplicate={(story) => console.log('Duplicate story', story)}
            onToggleEnabled={(id) => console.log('Toggle story', id)}
            onPreview={(story) => console.log('Preview story', story)}
            readOnly={isDemo}
          />
        </div>

        {/* Selected Story Details */}
        <div className="space-y-6">
          {selectedStory ? (
            <Tabs defaultValue="flow" className="w-full">
              <TabsList>
                <TabsTrigger value="flow">Flow View</TabsTrigger>
                <TabsTrigger value="steps">
                  Steps ({selectedStory.steps.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="flow" className="mt-4">
                <StoryFlowCanvas
                  story={selectedStory}
                  selectedStepIndex={selectedStepIndex}
                  onSelectStep={setSelectedStepIndex}
                  onAddStep={(afterIndex) =>
                    console.log('Add step after', afterIndex)
                  }
                  readOnly={isDemo}
                />
              </TabsContent>

              <TabsContent value="steps" className="mt-4">
                <div className="rounded-lg border bg-card">
                  <div className="p-4 border-b">
                    <h3 className="font-medium">{selectedStory.name}</h3>
                    {selectedStory.description && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {selectedStory.description}
                      </p>
                    )}
                  </div>
                  <ScrollArea className="h-[500px]">
                    <div className="p-4 space-y-2">
                      {selectedStory.steps.map((step, index) => (
                        <StepEditor
                          key={index}
                          step={step}
                          index={index}
                          isExpanded={selectedStepIndex === index}
                          onToggleExpand={() =>
                            setSelectedStepIndex(
                              selectedStepIndex === index ? null : index
                            )
                          }
                          onChange={(updatedStep) =>
                            console.log('Update step', index, updatedStep)
                          }
                          onDelete={() => console.log('Delete step', index)}
                          onDuplicate={() =>
                            console.log('Duplicate step', index)
                          }
                          onAddAfter={() =>
                            console.log('Add step after', index)
                          }
                          readOnly={isDemo}
                        />
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              </TabsContent>
            </Tabs>
          ) : (
            <div className="rounded-lg border bg-card p-8 text-center">
              <p className="text-muted-foreground">
                Select a story to view its details
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
