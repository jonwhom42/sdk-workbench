'use client';

import * as React from 'react';
import { AlertCircle } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ConfigCard } from './ConfigCard';
import { PropertyList } from './PropertyList';
import { PagenameList } from './PagenameList';
import { RawConfigViewer } from './RawConfigViewer';
import { useConfigStore, useWorkbenchStore } from '@/store';
import type { SDKConfig } from '@workbench/types';

// Demo config for when no site is selected
const DEMO_CONFIG: SDKConfig = {
  siteKey: 'demo-site',
  container: 'draft',
  version: '1.0.0',
  region: 'US',
  modules: {
    sdk: { enabled: true },
    surveyEngine: { enabled: true },
    recordingEngine: { enabled: false },
  },
  stories: [
    {
      id: 'story-1',
      name: 'Homepage Survey',
      enabled: true,
      steps: [],
      repeatAfter: 'session',
      description: 'Show survey on homepage after 30 seconds',
    },
    {
      id: 'story-2',
      name: 'Exit Intent',
      enabled: true,
      steps: [],
      repeatAfter: { type: 'days', value: 7 },
      description: 'Show exit intent popup',
    },
  ],
  properties: [
    {
      id: 'prop-1',
      name: 'userType',
      type: 'dataLayer',
      path: 'user.type',
      description: 'Type of user (guest, member, premium)',
    },
    {
      id: 'prop-2',
      name: 'cartValue',
      type: 'javascript',
      expression: 'window.cart?.total || 0',
      description: 'Current cart value in dollars',
    },
    {
      id: 'prop-3',
      name: 'pageCategory',
      type: 'meta',
      metaName: 'category',
      description: 'Page category from meta tag',
    },
  ],
  pagenames: [
    {
      id: 'pn-1',
      name: 'Homepage',
      pattern: '^/$',
      type: 'regexp',
    },
    {
      id: 'pn-2',
      name: 'Product Pages',
      pattern: '/products/',
      type: 'contains',
    },
    {
      id: 'pn-3',
      name: 'Checkout',
      pattern: '/checkout',
      type: 'contains',
    },
    {
      id: 'pn-4',
      name: 'Account Pages',
      pattern: '/account/',
      type: 'startsWith',
    },
  ],
};

export function ConfigPageContent(): React.ReactElement {
  const { currentSiteKey } = useWorkbenchStore();
  const {
    editedConfig,
    selectedPropertyId,
    selectedPagenameId,
    selectProperty,
    selectPagename,
  } = useConfigStore();

  // Use demo config if no real config loaded
  const config = editedConfig || DEMO_CONFIG;
  const isDemo = !editedConfig;

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Configuration</h1>
        <p className="text-muted-foreground">
          View and manage SDK configuration, properties, and pagenames
        </p>
      </div>

      {isDemo && (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-yellow-500/50 bg-yellow-500/10 p-4">
          <AlertCircle className="h-5 w-5 text-yellow-500" />
          <p className="text-sm">
            <span className="font-medium">Demo Mode:</span> Showing sample configuration.
            {!currentSiteKey && ' Select a site to view real configuration data.'}
          </p>
        </div>
      )}

      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="properties">
            Properties ({config.properties.length})
          </TabsTrigger>
          <TabsTrigger value="pagenames">
            Pagenames ({config.pagenames.length})
          </TabsTrigger>
          <TabsTrigger value="raw">Raw Config</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <ConfigCard config={config} />
        </TabsContent>

        <TabsContent value="properties" className="mt-6">
          <PropertyList
            properties={config.properties}
            selectedId={selectedPropertyId}
            onSelect={selectProperty}
            onAdd={() => console.log('Add property')}
            onEdit={(prop) => console.log('Edit property', prop)}
            onDelete={(id) => console.log('Delete property', id)}
            onDuplicate={(prop) => console.log('Duplicate property', prop)}
            readOnly={isDemo}
          />
        </TabsContent>

        <TabsContent value="pagenames" className="mt-6">
          <PagenameList
            pagenames={config.pagenames}
            selectedId={selectedPagenameId}
            testUrl={typeof window !== 'undefined' ? window.location.pathname : '/'}
            onSelect={selectPagename}
            onAdd={() => console.log('Add pagename')}
            onEdit={(pn) => console.log('Edit pagename', pn)}
            onDelete={(id) => console.log('Delete pagename', id)}
            onDuplicate={(pn) => console.log('Duplicate pagename', pn)}
            onTest={(pn) => console.log('Test pagename', pn)}
            readOnly={isDemo}
          />
        </TabsContent>

        <TabsContent value="raw" className="mt-6">
          <RawConfigViewer config={config} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
