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
    title: 'Software Developer Intern — DevOps',
    org: 'Homeideas Technologies Private Limited, Coimbatore — product and service-based startup',
    period: 'Oct 2026 – present',
    points: [
      'Hired through campus placement as a Software Developer Intern and assigned primarily to DevOps work, contributing to software development alongside.',
      'Supported the production deployment of a product: wrote Dockerfiles for containerization, configured the Caddy web server and assisted the team through deployment.',
      'Developed end-to-end (frontend to backend) modules for an in-house product using React.js, Fastify, Amazon DynamoDB, Typesense and Redis.',
      'Learned how the team ships products to cloud providers and automates builds and releases with CI/CD pipelines.',
      'Debugged and fixed minor bugs.',
    ],
  },
  {
    kind: 'education',
    title: 'B.E. Computer Science and Engineering',
    org: 'Kumaraguru College of Technology, Coimbatore',
    period: '2023 – 2027',
    points: ['CGPA 7.85 / 10.'],
  },
];
