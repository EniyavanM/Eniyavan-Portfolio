import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import {
  FEATURE_STATUSES,
  IMPACT_LEVELS,
  LAB_CATEGORIES,
  LAB_STATUSES,
  PROJECT_CATEGORIES,
  PROJECT_STATUSES,
  ROADMAP_STAGES,
} from './data/categories';

/** Calendar date in Asia/Kolkata. Kept as a string on purpose (see src/utils/dates.ts). */
// YAML turns bare `2026-12-08` into a Date at UTC midnight; convert it back to the same
// calendar string so authors can write dates with or without quotes.
const dateString = z.preprocess(
  (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: 'Use YYYY-MM-DD (Asia/Kolkata calendar date)' }),
);

const httpsUrl = z.url({ protocol: /^https$/, error: 'Links must be https:// URLs' });

/** Folder-per-entry collections use the folder name as the entry id. */
const folderId = ({ entry }: { entry: string }) => entry.split('/')[0] ?? entry;

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '*.{md,mdx}' }),
  schema: z.object({
    title: z.string().min(2),
    summary: z.string().min(20).max(220),
    /** One sentence a non-technical recruiter understands. */
    plainSummary: z.string().min(20).max(200),
    categories: z.array(z.enum(PROJECT_CATEGORIES)).min(1),
    status: z.enum(PROJECT_STATUSES),
    featured: z.boolean().default(false),
    order: z.number().int().default(100),
    stack: z.array(z.string()).min(1),
    repo: httpsUrl.nullable().default(null),
    demo: httpsUrl.nullable().default(null),
    started: dateString.optional(),
    updated: dateString,
    diagram: z.string().optional(),
    features: z.array(z.object({ name: z.string(), status: z.enum(FEATURE_STATUSES) })).default([]),
    draft: z.boolean().default(false),
    /** False until the owner has checked every statement in the case study. */
    reviewed: z.boolean().default(false),
  }),
});

const writing = defineCollection({
  loader: glob({ base: './src/content/writing', pattern: '*.{md,mdx}' }),
  schema: z.object({
    title: z.string().min(4),
    description: z.string().min(40).max(200),
    date: dateString,
    updated: dateString.optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(true),
  }),
});

const labs = defineCollection({
  loader: glob({
    base: './src/content/labs',
    pattern: '*/index.{md,mdx}',
    generateId: folderId,
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(4),
      summary: z.string().min(20).max(240),
      date: dateString,
      category: z.enum(LAB_CATEGORIES),
      tags: z.array(z.string()).default([]),
      status: z.enum(LAB_STATUSES),
      objective: z.string().min(10),
      outcome: z.string().optional(),
      diagram: z.string().optional(),
      cover: image().optional(),
      relatedProjects: z.array(reference('projects')).default([]),
      relatedTroubleshooting: z.array(reference('troubleshooting')).default([]),
      draft: z.boolean().default(true),
    }),
});

const journal = defineCollection({
  loader: glob({ base: './src/content/journal', pattern: '*.{md,mdx}' }),
  schema: z.object({
    title: z.string().min(4),
    date: dateString,
    category: z.enum(LAB_CATEGORIES),
    topics: z.array(z.string()).min(1),
    summary: z.string().min(20).max(280),
    applied: z.string().optional(),
    mistakes: z.string().optional(),
    references: z.array(z.object({ title: z.string(), url: httpsUrl })).default([]),
    relatedLabs: z.array(reference('labs')).default([]),
    draft: z.boolean().default(true),
  }),
});

const troubleshooting = defineCollection({
  loader: glob({
    base: './src/content/troubleshooting',
    pattern: '*/index.{md,mdx}',
    generateId: folderId,
  }),
  schema: z.object({
    title: z.string().min(4),
    date: dateString,
    category: z.enum(LAB_CATEGORIES),
    tags: z.array(z.string()).default([]),
    symptom: z.string().min(10),
    /** Sanitized: no account IDs, hostnames, IPs or keys. `pnpm content:scan` checks. */
    environment: z.string().min(3),
    impact: z.enum(IMPACT_LEVELS),
    resolved: z.boolean(),
    rootCause: z.string().min(10),
    relatedLabs: z.array(reference('labs')).default([]),
    draft: z.boolean().default(true),
  }),
});

const roadmap = defineCollection({
  loader: file('src/content/roadmap.yaml'),
  schema: z.object({
    topic: z.string(),
    category: z.enum(LAB_CATEGORIES),
    stage: z.enum(ROADMAP_STAGES),
    note: z.string().optional(),
    evidence: z
      .object({
        projects: z.array(reference('projects')).default([]),
        labs: z.array(reference('labs')).default([]),
        journal: z.array(reference('journal')).default([]),
        troubleshooting: z.array(reference('troubleshooting')).default([]),
      })
      .prefault({}),
  }),
});

export const collections = { projects, writing, labs, journal, troubleshooting, roadmap };
