export interface NavItem {
  label: string;
  href: string;
  /** Short mono identifier shown in the console-style menu. */
  key: string;
}

export interface NavVisibility {
  /** True when at least one published lab, journal or troubleshooting entry exists. */
  lab: boolean;
  /** True when at least one published article exists. */
  writing: boolean;
  /** True when at least one published certification or achievement exists. */
  achievements: boolean;
  /** True when at least one published AWS lab exists. */
  awsLabs: boolean;
  /** True when profile.showExperience is enabled. */
  experience: boolean;
}

export function getNavItems(visibility: NavVisibility): NavItem[] {
  const items: (NavItem | false)[] = [
    { label: 'Home', href: '/', key: 'home' },
    { label: 'About', href: '/about', key: 'about' },
    visibility.experience && { label: 'Experience', href: '/experience', key: 'exp' },
    { label: 'Projects', href: '/projects', key: 'stacks' },
    visibility.awsLabs && { label: 'AWS Labs', href: '/aws-labs', key: 'aws' },
    visibility.lab && { label: 'Lab', href: '/lab', key: 'lab' },
    visibility.writing && { label: 'Writing', href: '/writing', key: 'writing' },
    visibility.achievements && { label: 'Achievements', href: '/achievements', key: 'certs' },
    { label: 'Resume', href: '/resume', key: 'resume' },
    { label: 'Contact', href: '/contact', key: 'contact' },
  ];
  return items.filter((i): i is NavItem => Boolean(i));
}
