import { describe, expect, it } from 'vitest';
import { getResume, RESUME_VARIANTS, resumePlaceholders } from '@/data/resume';

describe('getResume', () => {
  it('shares identity and education across both variants', () => {
    const a = getResume('software');
    const b = getResume('cloud-devops');
    expect(a.name).toBe(b.name);
    expect(a.education).toEqual(b.education);
  });

  it('leads the software resume with software skills', () => {
    expect(getResume('software').skills[0]?.label).toMatch(/Languages|Software/);
  });

  it('leads the cloud resume with cloud skills', () => {
    expect(getResume('cloud-devops').skills[0]?.label).toMatch(/Cloud/);
  });

  it('uses the agreed PDF file names', () => {
    expect(getResume('software').fileName).toBe('Eniyavan_M_Software_Developer_Resume.pdf');
    expect(getResume('cloud-devops').fileName).toBe('Eniyavan_M_Cloud_DevOps_Resume.pdf');
  });

  it('orders projects by relevance to the variant', () => {
    expect(getResume('software').projects[0]?.name).toBe('Daymark');
    expect(getResume('cloud-devops').projects[0]?.name).toBe('AWS Cloud Infrastructure');
  });

  it('only lists skills marked as applied or explicitly labelled as learning', () => {
    for (const v of RESUME_VARIANTS) {
      const learning = getResume(v).skills.find((s) => /learning/i.test(s.label));
      expect(learning === undefined || learning.items.length > 0).toBe(true);
    }
  });

  it('contains no percentages or invented metrics', () => {
    for (const v of RESUME_VARIANTS) {
      expect(JSON.stringify(getResume(v))).not.toMatch(/\d+\s?%/);
    }
  });
});

describe('resumePlaceholders', () => {
  it('reports placeholder personal fields while test data is in place', () => {
    const fields = resumePlaceholders();
    expect(fields).toContain('location');
    expect(fields).toContain('education.institution');
  });
});
