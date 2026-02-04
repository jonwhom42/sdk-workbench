'use client';

import * as React from 'react';
import { WorkbenchLayout } from '@/components/layout';

interface WorkbenchRouteLayoutProps {
  children: React.ReactNode;
}

export default function WorkbenchRouteLayout({
  children,
}: WorkbenchRouteLayoutProps): React.ReactElement {
  return <WorkbenchLayout>{children}</WorkbenchLayout>;
}
