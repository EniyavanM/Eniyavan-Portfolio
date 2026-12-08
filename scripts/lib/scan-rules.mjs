// Patterns for content that must never be published. Used by `pnpm content:scan`.
const PRIVATE_V4 =
  /\b(?:10\.(?:\d{1,3}\.){2}\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})\b/g;

export const RULES = [
  { rule: 'aws-access-key', re: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g },
  { rule: 'aws-secret-key', re: /\baws_secret_access_key\s*[:=]\s*\S+/gi },
  { rule: 'aws-arn-account', re: /\barn:aws[\w-]*:[\w-]+:[\w-]*:\d{12}:/g },
  { rule: 'aws-account-id', re: /\baccount(?:[ _-]?id)?\s*[:=#]?\s*\d{12}\b/gi },
  { rule: 'private-ipv4', re: PRIVATE_V4 },
  { rule: 'private-key', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g },
  { rule: 'github-token', re: /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{30,})/g },
  { rule: 'slack-token', re: /\bxox[abprs]-[\w-]{10,}/g },
  { rule: 'bearer-token', re: /\bBearer\s+[\w-]+\.[\w.-]+|\bBearer\s+[\w-]{20,}/g },
  {
    rule: 'secret-assignment',
    re: /\b[\w-]*(?:secret|token|password|passwd|api[_-]?key)["']?\s*[:=]\s*["']?[^\s"'<>]{6,}/gi,
  },
  { rule: 'email', re: /\b[\w.+-]+@[\w-]+(?:\.[\w-]+)+\b/g },
];

/**
 * @param {string} text
 * @param {{ allowEmails?: string[] }} [opts]
 * @returns {{ rule: string, match: string, line: number }[]}
 */
export function scanText(text, opts = {}) {
  const allow = new Set((opts.allowEmails ?? []).map((e) => e.toLowerCase()));
  const lines = text.split(/\r?\n/);
  const findings = [];
  lines.forEach((line, i) => {
    const ignored = /scan-ignore/.test(line) || /scan-ignore/.test(lines[i - 1] ?? '');
    if (ignored) return;
    for (const { rule, re } of RULES) {
      for (const m of line.matchAll(re)) {
        const match = m[0];
        if (rule === 'email') {
          const e = match.toLowerCase();
          if (allow.has(e) || e.endsWith('@example.com') || e.endsWith('.example.com')) continue;
        }
        findings.push({ rule, match, line: i + 1 });
      }
    }
  });
  return findings;
}
