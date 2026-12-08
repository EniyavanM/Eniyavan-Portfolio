/**
 * Single source for both resumes. Personal details come from profile.ts; skills come from
 * skills.ts. Edit project bullets here. See docs/resume-guide.md.
 *
 * TEST DATA: project bullets mirror the draft case studies. Replace them with verified facts
 * before generating publishable PDFs (`pnpm resume:pdf` refuses while placeholders remain).
 */

import { listPlaceholderFields } from '../utils/placeholders';
import { profile } from './profile';
import { type SkillDomain, skillDomains } from './skills';

export const RESUME_VARIANTS = ['software', 'cloud-devops'] as const;
export type ResumeVariant = (typeof RESUME_VARIANTS)[number];

interface ResumeProject {
  name: string;
  line: string;
  bullets: Record<ResumeVariant, string[]>;
}

const PROJECTS: ResumeProject[] = [
  {
    name: 'Daymark',
    line: 'Personal productivity PWA · React, TypeScript, Cloudflare Pages',
    bullets: {
      software: [
        'Built an installable React + TypeScript progressive web app for daily tasks and food logging that works offline through a service worker and IndexedDB.',
        'Designed an authentication API (Fastify, Argon2id password hashing, JWTs in HTTP-only cookies) with per-user workspaces; implementation planned.',
      ],
      'cloud-devops': [
        'Deployed a React PWA as static assets on Cloudflare Pages from GitHub, with service-worker caching for offline use.',
      ],
    },
  },
  {
    name: 'AWS Cloud Infrastructure',
    line: 'Learning lab · VPC, EC2, ALB, Auto Scaling, RDS, CloudWatch, SNS, Lambda',
    bullets: {
      software: [
        'Built a three-tier AWS lab (load balancer, Auto Scaling web tier, private database) and documented each design decision.',
      ],
      'cloud-devops': [
        'Built a VPC across two Availability Zones with public, private application and private data subnets, NAT for outbound updates, and least-privilege security group chains.',
        'Placed EC2 instances running Nginx in an Auto Scaling group behind an Application Load Balancer with target-group health checks.',
        'Configured CloudWatch alarms publishing to SNS email notifications, and an S3 event triggering a Lambda function.',
        'Documented troubleshooting of unhealthy targets and missing NAT routes with root cause and verification.',
      ],
    },
  },
  {
    name: 'CrowdGuard AI',
    line: 'Computer-vision prototype · Python, YOLO, OpenCV, PyTorch',
    bullets: {
      software: [
        'Built a Python pipeline that samples video frames, detects people with a pre-trained YOLO model, and counts them per zone.',
        'Kept the risk-policy layer separate from detection so venue rules can be supplied and audited; documented that it is not validated for real use.',
      ],
      'cloud-devops': [
        'Built a Python computer-vision pipeline (OpenCV, YOLO) with separated ingest, inference and decision stages.',
      ],
    },
  },
];

const PROJECT_ORDER: Record<ResumeVariant, string[]> = {
  software: ['Daymark', 'CrowdGuard AI', 'AWS Cloud Infrastructure'],
  'cloud-devops': ['AWS Cloud Infrastructure', 'Daymark', 'CrowdGuard AI'],
};

const SKILL_ORDER: Record<ResumeVariant, SkillDomain['id'][]> = {
  software: ['software', 'security', 'devops', 'cloud'],
  'cloud-devops': ['cloud', 'devops', 'security', 'software'],
};

const SKILL_LABELS: Record<SkillDomain['id'], string> = {
  software: 'Languages and frameworks',
  cloud: 'Cloud (AWS)',
  devops: 'DevOps and tooling',
  security: 'Security and data',
};

const META: Record<ResumeVariant, { title: string; fileName: string; summary: string }> = {
  software: {
    title: 'Software Developer',
    fileName: 'Eniyavan_M_Software_Developer_Resume.pdf',
    summary:
      'Entry-level software developer working in TypeScript, React and Python, with hands-on cloud deployment experience. Builds applications with security in the design — least privilege, hashed credentials, HTTP-only sessions — and documents decisions and trade-offs.',
  },
  'cloud-devops': {
    title: 'Cloud & DevOps Engineer',
    fileName: 'Eniyavan_M_Cloud_DevOps_Resume.pdf',
    summary:
      'Entry-level cloud and DevOps engineer who builds and documents AWS environments hands-on: VPC networking, load balancing, Auto Scaling, monitoring and alerting, and IAM least privilege. Comfortable on Linux, with Git-based deployment and a habit of writing up root causes.',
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
