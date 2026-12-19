import { resumeLayoutId } from './resumeLayouts';

export function asText(value) {
  return typeof value === 'string' || typeof value === 'number' ? String(value) : '';
}

function list(value) {
  return Array.isArray(value) ? value.filter(Boolean) : [];
}

function entries(value) {
  return list(value).filter((entry) => typeof entry === 'object' && !Array.isArray(entry));
}

export function normalizeResume(data = {}) {
  const contact = data.contactInfo || {};
  return {
    title: asText(data.title).trim() || 'Untitled resume',
    layout: resumeLayoutId(data.layout),
    contactInfo: {
      name: asText(contact.name),
      email: asText(contact.email),
      phone: asText(contact.phone),
      linkedin: asText(contact.linkedin),
      github: asText(contact.github),
    },
    summary: asText(data.summary),
    educationList: entries(data.educationList),
    internships: entries(data.internships),
    projects: entries(data.projects),
    skillGroups: entries(data.skillGroups).map((group) => ({ name: asText(group.name), skills: Array.isArray(group.skills) ? group.skills.map(asText) : [] })),
    achievements: list(data.achievements).map(asText).filter(Boolean),
  };
}

export function resumeContent(resume) {
  const hasEntry = (entry) => Object.values(entry).some((value) => asText(value).trim());
  return {
    layout: resumeLayoutId(resume.layout),
    contactInfo: resume.contactInfo,
    summary: resume.summary,
    educationList: resume.educationList.filter(hasEntry),
    internships: resume.internships.filter(hasEntry),
    projects: resume.projects.filter(hasEntry),
    skillGroups: resume.skillGroups.map((group) => ({ name: group.name.trim(), skills: group.skills.map((skill) => skill.trim()).filter(Boolean) })).filter((group) => group.name || group.skills.length),
    achievements: resume.achievements.filter((value) => asText(value).trim()),
  };
}

export const sampleResume = normalizeResume({
  title: 'Product Designer',
  contactInfo: {
    name: 'Maya Chen',
    email: 'maya.chen@example.com',
    phone: '+1 (415) 555-0142',
    linkedin: 'linkedin.com/in/maya-chen',
    github: 'github.com/maya-chen',
  },
  summary: 'Product designer focused on making complex workflows easier to understand. Experienced in research, interaction design, and building accessible design systems with engineering teams.',
  educationList: [
    { institute: 'California College of the Arts', degree: 'B.A. in Interaction Design', duration: '2022 – 2026' },
  ],
  internships: [
    {
      role: 'Product Design Intern',
      company: 'Fieldwork Studio',
      duration: 'May – Aug 2026',
      description: '- Redesigned a reporting workflow based on eight customer interviews.\n- Built and documented 12 reusable components with the design systems team.',
    },
    {
      role: 'UX Design Intern',
      company: 'Northline Labs',
      duration: 'Jun – Aug 2025',
      description: '- Tested onboarding prototypes and mapped opportunities to improve activation.',
    },
  ],
  projects: [{
    title: 'Common Ground',
    techStack: 'Community event discovery',
    description: '- Designed a mobile experience for finding neighborhood events and prototyped the sign-up flow.',
  }],
  skillGroups: [
    { name: 'Design', skills: ['Figma', 'Prototyping', 'Design systems'] },
    { name: 'Research', skills: ['User research', 'Accessibility'] },
  ],
});
