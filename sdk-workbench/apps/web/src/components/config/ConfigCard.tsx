'use client';

import * as React from 'react';
import { Settings, Globe, Server, Calendar, Hash } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { SDKConfig } from '@workbench/types';

interface ConfigCardProps {
  config: SDKConfig;
  className?: string;
}

export function ConfigCard({
  config,
  className,
}: ConfigCardProps): React.ReactElement {
  return (
    <Card className={cn('', className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-lg">Configuration Overview</CardTitle>
          </div>
          <Badge variant="outline">v{config.version}</Badge>
        </div>
        <CardDescription>
          SDK configuration for {config.siteKey}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ConfigStat
            icon={Globe}
            label="Site Key"
            value={config.siteKey}
          />
          <ConfigStat
            icon={Server}
            label="Container"
            value={config.container}
          />
          <ConfigStat
            icon={Hash}
            label="Region"
            value={config.region || 'N/A'}
          />
          <ConfigStat
            icon={Calendar}
            label="Stories"
            value={String(config.stories.length)}
          />
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <CountCard
            label="Properties"
            count={config.properties.length}
            description="Custom page properties"
          />
          <CountCard
            label="Pagenames"
            count={config.pagenames.length}
            description="URL matching rules"
          />
          <CountCard
            label="Modules"
            count={Object.keys(config.modules || {}).length}
            description="Active SDK modules"
          />
        </div>
      </CardContent>
    </Card>
  );
}

interface ConfigStatProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}

function ConfigStat({
  icon: Icon,
  label,
  value,
}: ConfigStatProps): React.ReactElement {
  return (
    <div className="flex items-center gap-3 rounded-lg border p-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
        <Icon className="h-5 w-5 text-muted-foreground" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate font-medium">{value}</p>
      </div>
    </div>
  );
}

interface CountCardProps {
  label: string;
  count: number;
  description: string;
}

function CountCard({
  label,
  count,
  description,
}: CountCardProps): React.ReactElement {
  return (
    <div className="rounded-lg border p-4">
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold">{count}</span>
        <span className="text-sm font-medium">{label}</span>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{description}</p>
    </div>
  );
}
