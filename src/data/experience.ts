import { profile } from './profile';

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
    org: 'Homeideas Technologies Private Limited, Coimbatore — product and service-based startup',
    period: 'Oct 2026 – present',
    points: [
      'Develops frontend and backend features for in-house products using React.js and Fastify.',
      'Works with Amazon DynamoDB for data storage, Typesense for search and Redis for caching.',
      'Gains hands-on exposure to microservices deployment on Amazon ECS, AWS Lambda and Amazon EKS, and to event-driven workflows using Amazon SQS and SNS.',
      'Explores CI/CD and automated releases, contributes backend fixes and supports application maintenance.',
    ],
  },
  ...(profile.education
    ? [
        {
          kind: 'education' as const,
          title: profile.education.degree,
          org: profile.education.institution,
          period: profile.education.period,
          points: profile.education.note ? [profile.education.note] : [],
        },
      ]
    : []),
  ...(profile.secondaryEducation
    ? [
        {
          kind: 'education' as const,
          title: 'Higher Secondary Education',
          org: profile.secondaryEducation.institution,
          period: profile.secondaryEducation.period,
          points: [profile.secondaryEducation.note],
        },
      ]
    : []),
];
