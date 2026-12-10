/**
 * Single source for both resumes. Personal details come from profile.ts; skills come from
 * skills.ts. Edit project bullets here. See docs/resume-guide.md.
 *
 * Content follows the owner's resume (Dec 2026). Experience comes from experience.ts.
 * Keep detail in the portfolio case studies; keep the resume short.
 */

import { listPlaceholderFields } from '../utils/placeholders';
import { experience } from './experience';
import { profile } from './profile';
import { type SkillDomain, skillDomains } from './skills';

export const RESUME_VARIANTS = ['cloud-devops', 'software'] as const;
export type ResumeVariant = (typeof RESUME_VARIANTS)[number];

interface ResumeProject {
  name: string;
  line: string;
  bullets: Record<ResumeVariant, string[]>;
}

const PROJECTS: ResumeProject[] = [
  {
    name: 'InsightStack — Enterprise SaaS Analytics Platform',
    line: 'React.js, Django REST Framework, PostgreSQL, Redis, Celery, JWT, Gemini AI',
    bullets: {
      software: [
        'Developed a multi-tenant SaaS analytics platform for managing datasets, dashboards, KPIs and business reports.',
        'Built REST APIs with Django REST Framework and implemented JWT authentication, RBAC and workspace-level data isolation.',
        'Optimised database access with Redis caching, select_related() and prefetch_related(), and integrated Gemini AI for automated business insights.',
      ],
      'cloud-devops': [
        'Developed a multi-tenant SaaS analytics platform with Django REST Framework, PostgreSQL, Redis and Celery.',
        'Implemented JWT authentication, RBAC and workspace-level data isolation.',
      ],
    },
  },
  {
    name: 'CI/CD Pipeline on AWS ECS',
    line: 'FastAPI, Python, Docker, GitHub Actions, AWS ECS, ECR, EC2, ALB, CloudWatch',
    bullets: {
      software: [
        'Built a CI/CD pipeline that containerises a FastAPI application with Docker and deploys it to AWS ECS through GitHub Actions.',
      ],
      'cloud-devops': [
        'Built an automated CI/CD pipeline to containerise and deploy a FastAPI application using Docker, GitHub Actions and AWS ECS.',
        'Configured Amazon ECR for image management and ECS deployment behind an Application Load Balancer.',
        'Implemented CloudWatch logging and troubleshooting workflows for deployment failures, container health and runtime issues.',
      ],
    },
  },
  {
    name: 'AWS Cloud Engineering Labs',
    line: 'EC2, S3, VPC, ALB, Auto Scaling, RDS, Lambda, API Gateway, SQS, SNS, DynamoDB',
    bullets: {
      software: [
        'Built an asynchronous order pipeline (API Gateway, Lambda, SQS, DynamoDB) with input validation and conditional writes for duplicate protection.',
      ],
      'cloud-devops': [
        'Designed asynchronous order processing with API Gateway, Lambda, SQS, a dead-letter queue and DynamoDB conditional writes for duplicate protection.',
        'Diagnosed IAM permission failures through CloudWatch logs and restored access with scoped execution-role permissions.',
        'Built a segmented VPC with a public load balancer and private application and database tiers.',
        'Resolved Lambda layer native-dependency incompatibilities (Pillow on Python 3.12, x86_64).',
      ],
    },
  },
];

const PROJECT_ORDER: Record<ResumeVariant, string[]> = {
  software: [
    'InsightStack — Enterprise SaaS Analytics Platform',
    'CI/CD Pipeline on AWS ECS',
    'AWS Cloud Engineering Labs',
  ],
  'cloud-devops': [
    'CI/CD Pipeline on AWS ECS',
    'AWS Cloud Engineering Labs',
    'InsightStack — Enterprise SaaS Analytics Platform',
  ],
};

const SKILL_ORDER: Record<ResumeVariant, SkillDomain['id'][]> = {
  software: ['software', 'security', 'devops', 'cloud'],
  'cloud-devops': ['cloud', 'devops', 'security', 'software'],
};

const SKILL_LABELS: Record<SkillDomain['id'], string> = {
  software: 'Languages and frameworks',
  cloud: 'Cloud (AWS)',
  devops: 'DevOps and tooling',
  security: 'Databases, search and caching',
};

const META: Record<ResumeVariant, { title: string; fileName: string; summary: string }> = {
  software: {
    title: 'Software Developer',
    fileName: 'Eniyavan_M_Software_Developer_Resume.pdf',
    summary:
      'Computer Science undergraduate and Software Developer Intern at Homeideas Technologies, developing end-to-end modules with React.js, Fastify, Amazon DynamoDB, Typesense and Redis alongside DevOps work. Strong foundation in DSA, OOP and DBMS. AWS Certified Cloud Practitioner.',
  },
  'cloud-devops': {
    title: 'Cloud & DevOps Engineer',
    fileName: 'Eniyavan_M_Cloud_DevOps_Resume.pdf',
    summary:
      'Computer Science undergraduate and Software Developer Intern at Homeideas Technologies, working primarily in DevOps: containerizing applications with Docker, configuring the Caddy web server and supporting production deployments, with exposure to CI/CD pipeline automation. Builds and documents hands-on AWS architectures with root-cause write-ups. AWS Certified Cloud Practitioner.',
  },
};

export interface ResumeView {
  variant: ResumeVariant;
  title: string;
  fileName: string;
  name: string;
  contact: { label: string; value: string; href?: string }[];
  summary: string;
  skills: { label: string; items: string[] }[];
  experience: { title: string; org: string; period: string; points: string[] }[];
  projects: { name: string; line: string; bullets: string[] }[];
  education: { degree: string; institution: string; period: string } | null;
}

export function getResume(variant: ResumeVariant): ResumeView {
  const meta = META[variant];
  const applied = SKILL_ORDER[variant].map((id) => {
    const d = skillDomains.find((s) => s.id === id) as SkillDomain;
    return {
      label: SKILL_LABELS[id],
      items: d.skills.filter((s) => s.level === 'applied').map((s) => s.name),
    };
  });
  const learning = SKILL_ORDER[variant]
    .flatMap((id) => skillDomains.find((s) => s.id === id)?.skills ?? [])
    .filter((s) => s.level === 'learning')
    .map((s) => s.name);

  const contact: ResumeView['contact'] = [];
  if (profile.email)
    contact.push({ label: 'Email', value: profile.email, href: `mailto:${profile.email}` });
  if (profile.location) contact.push({ label: 'Location', value: profile.location });
  if (profile.links.github)
    contact.push({
      label: 'GitHub',
      value: profile.links.github.replace(/^https:\/\//, ''),
      href: profile.links.github,
    });
  if (profile.links.linkedin)
    contact.push({
      label: 'LinkedIn',
      value: profile.links.linkedin.replace(/^https:\/\/(www\.)?/, ''),
      href: profile.links.linkedin,
    });

  return {
    variant,
    title: meta.title,
    fileName: meta.fileName,
    name: profile.name,
    contact,
    summary: meta.summary,
    skills: [
      ...applied.filter((g) => g.items.length > 0),
      ...(learning.length ? [{ label: 'Currently learning', items: learning }] : []),
    ],
    experience: experience
      .filter((e) => e.kind === 'work' || e.kind === 'internship')
      .map(({ title, org, period, points }) => ({ title, org, period, points })),
    projects: PROJECT_ORDER[variant].map((n) => {
      const p = PROJECTS.find((x) => x.name === n) as ResumeProject;
      return { name: p.name, line: p.line, bullets: p.bullets[variant] };
    }),
    education: profile.education,
  };
}

/** Personal fields still holding placeholders; the PDF script refuses to publish while any remain. */
export function resumePlaceholders(): string[] {
  return listPlaceholderFields({
    email: profile.email,
    location: profile.location,
    education: profile.education,
  });
}
