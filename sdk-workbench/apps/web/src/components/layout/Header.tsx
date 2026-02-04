'use client';

import * as React from 'react';
import Link from 'next/link';
import { Menu, Moon, Sun, Settings, HelpCircle } from 'lucide-react';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useWorkbenchStore } from '@/store';

interface HeaderProps {
  className?: string;
}

export function Header({ className }: HeaderProps): React.ReactElement {
  const { theme, setTheme } = useTheme();
  const {
    currentSiteKey,
    currentContainer,
    connectionStatus,
    toggleSidebar
  } = useWorkbenchStore();

  return (
    <header
      className={cn(
        'flex h-14 items-center justify-between border-b bg-card px-4',
        className
      )}
    >
      {/* Left Section */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          aria-label="Toggle sidebar"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <span className="text-sm font-bold">SW</span>
          </div>
          <span className="font-semibold hidden sm:inline">SDK Workbench</span>
        </Link>
      </div>

      {/* Center Section - Site/Container Info */}
      <div className="flex items-center gap-2">
        {currentSiteKey ? (
          <div className="flex items-center gap-2 rounded-md bg-muted px-3 py-1.5">
            <span className="text-sm font-medium">{currentSiteKey}</span>
            {currentContainer && (
              <>
                <span className="text-muted-foreground">/</span>
                <span className="text-sm text-muted-foreground">
                  {currentContainer}
                </span>
              </>
            )}
            <div
              className={cn(
                'ml-2 h-2 w-2 rounded-full',
                connectionStatus === 'connected' && 'bg-green-500',
                connectionStatus === 'connecting' && 'bg-yellow-500 animate-pulse',
                connectionStatus === 'disconnected' && 'bg-gray-400',
                connectionStatus === 'error' && 'bg-red-500'
              )}
            />
          </div>
        ) : (
          <Button variant="outline" size="sm" asChild>
            <Link href="/">Select Site</Link>
          </Button>
        )}
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-2">
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle theme"
            >
              <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Toggle theme</TooltipContent>
        </Tooltip>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <Settings className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href="/settings">Settings</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <HelpCircle className="mr-2 h-4 w-4" />
              Help
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
