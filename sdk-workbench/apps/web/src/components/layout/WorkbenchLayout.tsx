'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { AIPanel, AIPanelToggle } from './AIPanel';
import { useWorkbenchStore } from '@/store';

interface WorkbenchLayoutProps {
  children: React.ReactNode;
  className?: string;
  /** Whether to show the header (default: true) */
  showHeader?: boolean;
  /** Whether to show the sidebar (default: true) */
  showSidebar?: boolean;
  /** Whether to show the AI panel toggle (default: true) */
  showAIPanel?: boolean;
}

export function WorkbenchLayout({
  children,
  className,
  showHeader = true,
  showSidebar = true,
  showAIPanel = true,
}: WorkbenchLayoutProps): React.ReactElement {
  const { sidebarOpen } = useWorkbenchStore();

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      {/* Header */}
      {showHeader && (
        <Header className={cn(!showSidebar && 'pl-4')} />
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        {showSidebar && <Sidebar />}

        {/* Content */}
        <main
          className={cn(
            'flex-1 overflow-auto',
            className
          )}
        >
          {children}
        </main>

        {/* AI Panel */}
        {showAIPanel && <AIPanel />}
      </div>

      {/* Floating AI Toggle (when sidebar is collapsed) */}
      {showAIPanel && !sidebarOpen && (
        <div className="fixed bottom-4 right-4 z-50">
          <AIPanelToggle />
        </div>
      )}
    </div>
  );
}

// Re-export components for convenience
export { Header } from './Header';
export { Sidebar } from './Sidebar';
export { AIPanel, AIPanelToggle } from './AIPanel';
