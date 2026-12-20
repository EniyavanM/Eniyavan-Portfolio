/**
 * Skills by engineering domain.
 *
 * level:
 *  - 'applied'  → used in a project or lab on this site (link it in `evidence` when possible)
 *  - 'learning' → currently studying; not yet demonstrated in published work
 *
 * Source: the owner's resume. 'applied' items link to the AWS lab or the internship
 * (/experience) that shows them; '(basics)' items are listed as learning.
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
      { name: 'JavaScript', level: 'applied', evidence: '/experience' },
      { name: 'React.js', level: 'applied', evidence: '/experience' },
      { name: 'Fastify', level: 'applied', evidence: '/experience' },
      { name: 'REST APIs', level: 'applied', evidence: '/experience' },
      {
        name: 'Python',
        level: 'applied',
        evidence: '/aws-labs/task-05-serverless-image-processing',
      },
      { name: 'Java', level: 'applied' },
      { name: 'C', level: 'applied' },
      { name: 'SQL', level: 'applied' },
      { name: 'Go', level: 'learning' },
    ],
  },
  {
    id: 'cloud',
    title: 'Cloud engineering',
    plain: 'Running those applications on Amazon Web Services.',
    skills: [
      { name: 'AWS EC2', level: 'applied', evidence: '/aws-labs/task-01-ec2-s3-web-hosting' },
      { name: 'Amazon S3', level: 'applied', evidence: '/aws-labs/task-01-ec2-s3-web-hosting' },
      { name: 'AWS IAM', level: 'applied', evidence: '/aws-labs/task-06-async-order-processing' },
      { name: 'Amazon VPC', level: 'applied', evidence: '/aws-labs/task-04-secure-three-tier-vpc' },
      {
        name: 'Application Load Balancer',
        level: 'applied',
        evidence: '/aws-labs/task-03-elastic-web-infrastructure',
      },
      {
        name: 'Auto Scaling Groups',
        level: 'applied',
        evidence: '/aws-labs/task-03-elastic-web-infrastructure',
      },
      { name: 'Amazon RDS', level: 'applied', evidence: '/aws-labs/task-04-secure-three-tier-vpc' },
      {
        name: 'AWS Lambda',
        level: 'applied',
        evidence: '/aws-labs/task-05-serverless-image-processing',
      },
      {
        name: 'Amazon SQS',
        level: 'applied',
        evidence: '/aws-labs/task-06-async-order-processing',
      },
      {
        name: 'Amazon SNS',
        level: 'applied',
        evidence: '/aws-labs/task-06-async-order-processing',
      },
      {
        name: 'API Gateway',
        level: 'applied',
        evidence: '/aws-labs/task-06-async-order-processing',
      },
      {
        name: 'Amazon CloudWatch',
        level: 'applied',
        evidence: '/aws-labs/task-03-elastic-web-infrastructure',
      },
      { name: 'Amazon ECS', level: 'applied', evidence: '/experience' },
      { name: 'Amazon EKS', level: 'applied', evidence: '/experience' },
    ],
  },
  {
    id: 'devops',
    title: 'DevOps and infrastructure',
    plain: 'Shipping changes safely and keeping systems healthy.',
    skills: [
      { name: 'Linux', level: 'applied', evidence: '/aws-labs/task-02-ec2-user-data-bootstrap' },
      { name: 'Bash', level: 'applied', evidence: '/aws-labs/task-02-ec2-user-data-bootstrap' },
      { name: 'Nginx', level: 'applied', evidence: '/aws-labs/task-01-ec2-s3-web-hosting' },
      { name: 'Docker', level: 'applied', evidence: '/experience' },
      { name: 'GitHub Actions', level: 'applied', evidence: '/#site-pipeline' },
      { name: 'CI/CD', level: 'applied', evidence: '/experience' },
      { name: 'Git', level: 'applied' },
      { name: 'GitHub', level: 'applied' },
      {
        name: 'Infrastructure troubleshooting',
        level: 'applied',
        evidence: '/aws-labs',
      },
      { name: 'Kubernetes', level: 'learning' },
    ],
  },
  {
    id: 'security',
    title: 'Databases, search and caching',
    plain: 'Storing, finding and serving data quickly and safely.',
    skills: [
      {
        name: 'Amazon DynamoDB',
        level: 'applied',
        evidence: '/aws-labs/task-06-async-order-processing',
      },
      { name: 'PostgreSQL', level: 'applied', evidence: '/projects/daymark' },
      { name: 'MySQL', level: 'applied' },
      { name: 'MongoDB', level: 'applied' },
      { name: 'Redis', level: 'applied', evidence: '/experience' },
      { name: 'Typesense', level: 'applied', evidence: '/experience' },
      {
        name: 'IAM least privilege',
        level: 'applied',
        evidence: '/aws-labs/task-06-async-order-processing',
      },
    ],
  },
];
