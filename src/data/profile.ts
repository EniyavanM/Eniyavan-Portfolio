/**
 * Single source of truth for personal details.
 *
 * TEST DATA: values in [brackets], `null`, or on example.com are placeholders.
 * The UI hides unset links, structured data omits them, and the resume PDF script
 * refuses to produce publishable PDFs while any remain. See docs/personal-info-checklist.md.
 */
export interface Profile {
  name: string;
  shortName: string;
  initials: string;
  /** Shown in the status bar instead of a domain the owner may not control. */
  handle: string;
  roles: string[];
  designation: string;
  headline: string;
  intro: string;
  /** Plain-language one-liner for non-technical readers. */
  plainIntro: string;
  location: string | null;
  /** Cosmetic status-bar label: the AWS region nearest to the owner. */
  region: string;
  timezone: string;
  email: string | null;
  links: {
    github: string | null;
    linkedin: string | null;
  };
  education: {
    degree: string;
    institution: string;
    period: string;
    note?: string;
  } | null;
  secondaryEducation?: {
    institution: string;
    period: string;
    note: string;
  };
  availability: string;
  /** Show /experience in navigation. Keep false until real entries exist. */
  showExperience: boolean;
}

export const profile: Profile = {
  name: 'Eniyavan M.',
  shortName: 'Eniyavan',
  initials: 'EM',
  handle: 'eniyavan.m',
  roles: ['DevOps Engineer', 'Cloud Architect', 'Software Developer'],
  designation: 'Aspiring DevOps Engineer & Cloud Architect · Software Developer',
  headline: 'Building software. Engineering infrastructure.',
  intro:
    'I focus on DevOps and cloud architecture, backed by software development, to build secure, reliable and maintainable digital solutions.',
  plainIntro:
    'An entry-level engineer who builds applications and the cloud systems that run them, and documents every lesson along the way.',
  location: 'Coimbatore, India',
  region: 'ap-south-1',
  timezone: 'Asia/Kolkata',
  email: 'eniyavan7778@gmail.com',
  links: {
    github: 'https://github.com/EniyavanM',
    linkedin: 'https://www.linkedin.com/in/eniyavanm/',
  },
  education: {
    degree: 'B.E. Computer Science and Engineering',
    institution: 'Kumaraguru College of Technology, Coimbatore',
    period: '2023 – 2027',
    note: 'CGPA 7.85 / 10',
  },
  secondaryEducation: {
    institution: 'Sankara Matric Hr Sec School, Peralam, Thiruvarur',
    period: '2021 – 2023',
    note: '95.6%',
  },
  availability: 'Open to entry-level DevOps, Cloud and Software Developer roles',
  showExperience: true,
};
