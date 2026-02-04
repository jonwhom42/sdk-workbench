'use client';

import * as React from 'react';
import Link from 'next/link';
import { FileCode, BookOpen, Bug, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface QuickActionProps {
  title: string;
  description: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

function QuickAction({
  title,
  description,
  href,
  icon: Icon,
}: QuickActionProps): React.ReactElement {
  return (
    <Link
      href={href}
      className="group flex flex-col gap-2 rounded-lg border bg-card p-6 transition-colors hover:border-primary"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </div>
        <h3 className="font-semibold">{title}</h3>
      </div>
      <p className="text-sm text-muted-foreground">{description}</p>
      <div className="mt-2 flex items-center gap-1 text-sm font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
        Get started <ArrowRight className="h-4 w-4" />
      </div>
    </Link>
  );
}

export default function DashboardPage(): React.ReactElement {
  return (
    <div className="container mx-auto max-w-5xl p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Welcome to SDK Workbench</h1>
        <p className="mt-2 text-muted-foreground">
          Testing, debugging, and configuration tool for the Verint Unified
          WebSDK
        </p>
      </div>

      {/* Site Selector Placeholder */}
      <div className="mb-8 rounded-lg border bg-card p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold">Current Site</h2>
            <p className="text-sm text-muted-foreground">
              No site selected. Select or create a site to get started.
            </p>
          </div>
          <Button>Select Site</Button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="mb-4 text-lg font-semibold">Quick Actions</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <QuickAction
            title="Config Inspector"
            description="View and debug SDK configurations, properties, and pagenames"
            href="/config"
            icon={FileCode}
          />
          <QuickAction
            title="Story Debugger"
            description="Test and debug condition/action sequences step by step"
            href="/stories"
            icon={BookOpen}
          />
          <QuickAction
            title="Live Debug"
            description="Connect to a live SDK instance and monitor events in real-time"
            href="/debug"
            icon={Bug}
          />
        </div>
      </div>

      {/* Recent Activity Placeholder */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">Recent Activity</h2>
        <div className="rounded-lg border bg-card p-6">
          <p className="text-sm text-muted-foreground">
            No recent activity. Start by selecting a site and exploring your SDK
            configuration.
          </p>
        </div>
      </div>
    </div>
  );
}
