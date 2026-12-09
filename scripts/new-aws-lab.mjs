// Creates the next numbered AWS lab as a draft.
//   pnpm new:aws-lab "Title"
// Picks the next task number from src/content/aws-labs, dates it in Asia/Kolkata, never overwrites.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { istToday } from '../src/utils/dates.ts';
import { slugify } from './lib/entries.mjs';

const DIR = 'src/content/aws-labs';
const title = process.argv.slice(2).join(' ').trim();
if (!title) {
  console.error('Usage: pnpm new:aws-lab "Title of the task"');
  process.exit(1);
}
mkdirSync(DIR, { recursive: true });
const used = readdirSync(DIR)
  .filter((f) => /\.mdx?$/.test(f))
  .map((f) => Number(/^task:\s*(\d+)/m.exec(readFileSync(`${DIR}/${f}`, 'utf8'))?.[1] ?? 0));
const task = Math.max(0, ...used) + 1;
const path = `${DIR}/task-${String(task).padStart(2, '0')}-${slugify(title)}.md`;
if (existsSync(path)) {
  console.error(`✗ ${path} already exists.`);
  process.exit(1);
}

writeFileSync(
  path,
  `---
task: ${task}
title: ${JSON.stringify(title)}
summary: The business problem in one or two sentences (20–240 characters).
area: Service · Service · Concept
date: ${istToday()}
# verified | pending-verification | in-progress | issue-identified | explored | proposed
status: in-progress
# diagram: add one in src/data/diagrams.ts, then put its id here
concepts: []
services:
  - name: Amazon EC2
    role: What it does in this lab.
troubleshooting: []
#  - title: Short description of the problem
#    status: verified
#    symptoms: What you saw.
#    error: |
#      Exact error text. Replace account IDs, ARNs and IPs with <placeholders>.
#    investigation:
#      - First thing you checked.
#    rootCause: Why it happened.
#    resolution: What you changed.
#    validation: How you proved the fix worked.
#    prevention: []
#    skills: []
checks: []
#  - item: Something you built or tested
#    status: verified
draft: true
---

## Overview

## Business scenario and problem

## Requirements

## Architecture decisions and trade-offs

## Implementation workflow

## Request lifecycle

## Security and IAM

## Monitoring and observability

## Testing and validation

## Cost

## Lessons learned

## Known limitations

## Future production improvements
`,
);
console.log(`✓ Created ${path} (Task ${String(task).padStart(2, '0')}, draft: true)`);
console.log('  Preview with `pnpm dev` → /aws-labs. Set draft: false when it is ready to publish.');
