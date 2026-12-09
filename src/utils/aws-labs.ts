import type { CollectionEntry } from 'astro:content';
import { getVisible } from './content';

/** "Task 01", "Task 12" … */
export function taskLabel(task: number): string {
  return `Task ${String(task).padStart(2, '0')}`;
}

/** Visible AWS labs in task order (drafts only in preview/dev). */
export async function getAwsLabs(): Promise<CollectionEntry<'awsLabs'>[]> {
  return (await getVisible('awsLabs')).sort((a, b) => a.data.task - b.data.task);
}
