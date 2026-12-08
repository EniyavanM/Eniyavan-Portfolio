import { describe, expect, it } from 'vitest';
import { entryPath, frontmatterDraft, renderEntry, slugify } from '../../scripts/lib/entries.mjs';
import { scanText } from '../../scripts/lib/scan-rules.mjs';

describe('slugify', () => {
  it('produces lowercase hyphenated slugs', () => {
    expect(slugify('VPC + ALB: Day 1!')).toBe('vpc-alb-day-1');
  });
  it('trims leading and trailing separators', () => {
    expect(slugify('  --Docker networks--  ')).toBe('docker-networks');
  });
});

describe('entryPath', () => {
  it('puts labs and troubleshooting in a folder with index.mdx', () => {
    expect(entryPath('lab', 'alb-health', '2026-12-08')).toBe(
      'src/content/labs/alb-health/index.mdx',
    );
    expect(entryPath('troubleshooting', 'nat', '2026-12-08')).toBe(
      'src/content/troubleshooting/nat/index.mdx',
    );
  });
  it('prefixes journal files with the date', () => {
    expect(entryPath('learning', 'iam', '2026-12-08')).toBe(
      'src/content/journal/2026-12-08-iam.mdx',
    );
  });
});

describe('renderEntry', () => {
  it('always creates drafts with the IST date and quoted title', () => {
    const out = renderEntry('learning', {
      title: 'Route: tables',
      date: '2026-12-08',
      category: 'aws',
      tags: ['vpc'],
    });
    expect(out).toMatch(/^draft: true$/m);
    expect(out).toMatch(/^date: 2026-12-08$/m);
    expect(out).toMatch(/^title: "Route: tables"$/m);
  });
});

describe('scanText', () => {
  const rules = (t: string, opts?: { allowEmails?: string[] }) =>
    scanText(t, opts).map((f) => f.rule);

  it('flags AWS access keys', () => {
    expect(rules('key AKIAABCDEFGHIJKLMNOP here')).toContain('aws-access-key');
  });
  it('flags private IPv4 addresses', () => {
    expect(rules('host 10.0.1.25')).toContain('private-ipv4');
    expect(rules('db at 192.168.1.9')).toContain('private-ipv4');
    expect(rules('172.20.3.4')).toContain('private-ipv4');
  });
  it('does not flag public or documentation addresses', () => {
    expect(rules('dns 8.8.8.8 and 172.15.0.1')).toEqual([]);
  });
  it('flags ARNs with account IDs', () => {
    expect(rules('arn:aws:iam::123456789012:role/x')).toContain('aws-arn-account');
  });
  it('flags private keys and secret assignments', () => {
    expect(rules('-----BEGIN RSA PRIVATE KEY-----')).toContain('private-key');
    expect(rules('DB_PASSWORD=supersecret123')).toContain('secret-assignment');
  });
  it('flags email addresses except allowed ones', () => {
    expect(rules('mail me@corp.io')).toContain('email');
    expect(rules('mail you@example.com', { allowEmails: [] })).toEqual([]);
    expect(rules('mail me@corp.io', { allowEmails: ['me@corp.io'] })).toEqual([]);
  });
  it('honours a scan-ignore comment on the same or previous line', () => {
    expect(rules('<!-- scan-ignore: docs example -->\n10.0.0.1')).toEqual([]);
  });
  it('reports line numbers', () => {
    expect(scanText('ok\nAKIAABCDEFGHIJKLMNOP')[0]?.line).toBe(2);
  });
});

describe('frontmatterDraft', () => {
  it('reads draft only from the frontmatter block', () => {
    expect(frontmatterDraft('---\ndraft: false\n---\n```yaml\ndraft: true\n```')).toBe(false);
    expect(frontmatterDraft('---\ntitle: x\ndraft: true\n---\nbody')).toBe(true);
    expect(frontmatterDraft('---\ndraft: false # reviewed\n---\n')).toBe(false);
    expect(frontmatterDraft('no frontmatter\ndraft: false')).toBeUndefined();
  });
});

describe('scanText: common secret forms', () => {
  const rules = (t: string) => scanText(t).map((f) => f.rule);
  it.each([
    ['"password": "hunter22"'],
    ['api_key: "abcd1234efgh"'],
    ['Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.abc'],
    ['github_pat_11ABCDEFG0123456789_abcdefghijklmnopqrstuv'],
    ['xoxb-123456789012-abcdefghijkl'],
    ['password: hunter2'],
  ])('flags %s', (t) => {
    expect(rules(t).length).toBeGreaterThan(0);
  });
});
