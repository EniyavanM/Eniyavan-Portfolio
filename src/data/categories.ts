/** Shared vocabularies. Labels are written for non-technical readers. */

export const PROJECT_CATEGORIES = ['devops', 'cloud', 'software', 'ai'] as const;
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export const PROJECT_CATEGORY_LABELS: Record<ProjectCategory, string> = {
  software: 'Software development',
  cloud: 'Cloud engineering',
  devops: 'DevOps',
  ai: 'Artificial intelligence',
};

export const PROJECT_STATUSES = [
  'completed',
  'in-development',
  'prototype',
  'learning-lab',
] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const FEATURE_STATUSES = ['implemented', 'in-progress', 'planned', 'experimental'] as const;
export type FeatureStatus = (typeof FEATURE_STATUSES)[number];

export const LAB_CATEGORIES = [
  'aws',
  'docker',
  'linux',
  'networking',
  'cicd',
  'security',
  'databases',
  'software',
] as const;
export type LabCategory = (typeof LAB_CATEGORIES)[number];

export const LAB_CATEGORY_LABELS: Record<LabCategory, string> = {
  aws: 'AWS',
  docker: 'Docker',
  linux: 'Linux',
  networking: 'Networking',
  cicd: 'CI/CD',
  security: 'Security',
  databases: 'Databases',
  software: 'Software',
};

export const LAB_STATUSES = ['completed', 'in-progress', 'blocked'] as const;
export type LabStatus = (typeof LAB_STATUSES)[number];

export const IMPACT_LEVELS = ['minor', 'moderate', 'major'] as const;
export const IMPACT_LABELS: Record<(typeof IMPACT_LEVELS)[number], string> = {
  minor: 'Minor — slowed me down',
  moderate: 'Moderate — blocked a task',
  major: 'Major — broke a working setup',
};

export const ROADMAP_STAGES = ['learning', 'practicing', 'planned', 'completed'] as const;
export type RoadmapStage = (typeof ROADMAP_STAGES)[number];

export const ROADMAP_STAGE_LABELS: Record<RoadmapStage, string> = {
  learning: 'Learning now',
  practicing: 'Practicing',
  planned: 'Planned',
  completed: 'Completed',
};

/** Honesty labels for AWS Labs. Every claim on a case study carries one of these. */
export const AWS_LAB_STATUSES = [
  'verified',
  'pending-verification',
  'in-progress',
  'issue-identified',
  'explored',
  'proposed',
] as const;
export type AwsLabStatus = (typeof AWS_LAB_STATUSES)[number];
