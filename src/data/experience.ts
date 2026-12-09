/**
 * Professional experience, education and practical learning, from the owner's resume.
 * Never list an internship, job or certificate that did not happen.
 */
export interface ExperienceEntry {
  kind: 'work' | 'internship' | 'education' | 'learning';
  title: string;
  org: string;
  period: string;
  points: string[];
}

export const experience: ExperienceEntry[] = [
  {
    kind: 'internship',
    title: 'DevOps & Software Development Intern',
    org: 'Homeideas Technologies Private Limited — product and service-based startup',
    period: 'Oct 2026 – present',
    points: [
      'Working on in-house products with React.js and Fastify, across frontend and backend.',
      'Using Amazon DynamoDB for data, Typesense for search and Redis for caching.',
      'Hands-on with deploying and managing microservices on AWS: ECS, Lambda and EKS.',
      'Exploring CI/CD pipelines and automated deployment following team DevOps practices.',
      'Identifying, debugging and fixing minor backend issues.',
      'Working with asynchronous messaging and event-driven designs using Amazon SQS and SNS.',
    ],
  },
  {
    kind: 'learning',
    title: 'AWS cloud engineering labs',
    org: 'Self-directed practice',
    period: 'Nov 2026 – present',
    points: [
      'Building AWS architectures from business scenarios and documenting each one in AWS Labs.',
      'Writing up every failure with root cause, fix and verification.',
    ],
  },
  {
    kind: 'education',
    title: 'B.E. Computer Science and Engineering',
    org: 'Kumaraguru College of Technology, Coimbatore',
    period: '2023 – 2027',
    points: [
      'CGPA 7.85 / 10.',
      'Coursework: Data Structures and Algorithms, OOP, DBMS, Operating Systems, Computer Networks.',
    ],
  },
  {
    kind: 'education',
    title: 'Higher Secondary',
    org: 'Sankara Matric Hr Sec School, Peralam, Thiruvarur',
    period: '2021 – 2023',
    points: ['Scored 95.6%.'],
  },
];
