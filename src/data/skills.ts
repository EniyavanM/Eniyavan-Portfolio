/**
 * Skills by engineering domain.
 *
 * level:
 *  - 'applied'  → used in a project or lab on this site (link it in `evidence` when possible)
 *  - 'learning' → currently studying; not yet demonstrated in published work
 *
 * TEST DATA: levels were inferred from the draft case studies. Review every line before
 * publishing; move an item to 'applied' only when a published project or lab shows it.
 */
export type SkillLevel = 'applied' | 'learning';

export interface Skill {
  name: string;
  level: SkillLevel;
  /** Optional link to the project or lab that demonstrates it. */
  evidence?: string;
}

export interface SkillDomain {
  id: 'software' | 'cloud' | 'devops' | 'security';
  title: string;
  /** One line for a non-technical reader. */
  plain: string;
  skills: Skill[];
}

export const skillDomains: SkillDomain[] = [
  {
    id: 'software',
    title: 'Software development',
    plain: 'Building the applications people use.',
    skills: [
      { name: 'JavaScript', level: 'applied', evidence: '/projects/daymark' },
      { name: 'TypeScript', level: 'applied', evidence: '/projects/daymark' },
      { name: 'React', level: 'applied', evidence: '/projects/daymark' },
      { name: 'Progressive Web Apps', level: 'applied', evidence: '/projects/daymark' },
      { name: 'Python', level: 'applied', evidence: '/projects/crowdguard-ai' },
      { name: 'REST APIs', level: 'learning' },
      { name: 'Node.js', level: 'learning' },
      { name: 'Fastify', level: 'learning' },
      { name: 'Java', level: 'learning' },
    ],
  },
  {
    id: 'cloud',
    title: 'Cloud engineering',
    plain: 'Running those applications on Amazon Web Services.',
    skills: [
      { name: 'AWS VPC', level: 'applied', evidence: '/projects/aws-cloud-infrastructure' },
      { name: 'AWS EC2', level: 'applied', evidence: '/projects/aws-cloud-infrastructure' },
      {
        name: 'Application Load Balancer',
        level: 'applied',
        evidence: '/projects/aws-cloud-infrastructure',
      },
      {
        name: 'Auto Scaling Groups',
        level: 'applied',
        evidence: '/projects/aws-cloud-infrastructure',
      },
      { name: 'AWS IAM', level: 'applied', evidence: '/projects/aws-cloud-infrastructure' },
      {
        name: 'Amazon CloudWatch',
        level: 'applied',
        evidence: '/projects/aws-cloud-infrastructure',
      },
      { name: 'Amazon SNS', level: 'applied', evidence: '/projects/aws-cloud-infrastructure' },
      { name: 'AWS S3', level: 'learning' },
      { name: 'AWS Lambda', level: 'learning' },
      { name: 'Amazon RDS', level: 'learning' },
      { name: 'Amazon DynamoDB', level: 'learning' },
    ],
  },
  {
    id: 'devops',
    title: 'DevOps and infrastructure',
    plain: 'Shipping changes safely and keeping systems healthy.',
    skills: [
      { name: 'Linux', level: 'applied', evidence: '/projects/aws-cloud-infrastructure' },
      { name: 'Git', level: 'applied' },
      { name: 'GitHub', level: 'applied' },
      { name: 'Nginx', level: 'applied', evidence: '/projects/aws-cloud-infrastructure' },
      { name: 'Cloud deployment', level: 'applied', evidence: '/projects/daymark' },
      {
        name: 'Infrastructure troubleshooting',
        level: 'applied',
        evidence: '/projects/aws-cloud-infrastructure',
      },
      { name: 'Docker', level: 'learning' },
      { name: 'Container networking', level: 'learning' },
      { name: 'CI/CD', level: 'learning' },
    ],
  },
  {
    id: 'security',
    title: 'Security and databases',
    plain: 'Protecting users and the data they trust a system with.',
    skills: [
      { name: 'IAM policies', level: 'applied', evidence: '/projects/aws-cloud-infrastructure' },
      { name: 'Application security fundamentals', level: 'learning' },
      { name: 'JWT authentication', level: 'learning' },
      { name: 'HTTP-only cookies', level: 'learning' },
      { name: 'Argon2id password hashing', level: 'learning' },
      { name: 'PostgreSQL', level: 'learning' },
      { name: 'Redis', level: 'learning' },
    ],
  },
];
