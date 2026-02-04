/**
 * @workbench/ui
 *
 * Shared React UI components for SDK Workbench.
 * Built with shadcn/ui patterns and Tailwind CSS.
 */

// Utility function for merging class names (shadcn pattern)
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge class names with Tailwind CSS conflict resolution
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// Re-export common UI types
export type { ClassValue };

// Components will be added in later phases
// export { Button } from './components/Button';
// export { Card } from './components/Card';
// etc.
