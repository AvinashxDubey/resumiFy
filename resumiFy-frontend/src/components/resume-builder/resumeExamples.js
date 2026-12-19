import { normalizeResume, sampleResume } from './resumeData';

export const resumeExamples = [
  {
    id: 'first-resume',
    label: 'First resume',
    title: 'Start with what you’ve done.',
    description: 'Show employers what you learned and built. Include coursework, a class project, or volunteer work that demonstrates the skills they need.',
    tone: 'clay',
    resume: normalizeResume({
      title: 'First resume',
      contactInfo: { name: 'Avery Morgan', email: 'avery.morgan@example.com' },
      summary: 'Recent information science graduate interested in making public services easier to access.',
      educationList: [{ institute: 'Westbridge University', degree: 'B.S. in Information Science', duration: '2022–2026' }],
      projects: [{
        title: 'Campus Resource Finder',
        description: 'Built a searchable directory of student services for a senior capstone. Interviewed 12 students and tested the navigation with first-year volunteers.',
      }],
      skillGroups: [{ name: 'Research and analysis', skills: ['User research', 'Data analysis', 'Excel', 'Content design'] }],
      achievements: ['Presented the capstone at the Faculty Research Showcase.'],
    }),
  },
  {
    id: 'project-focused',
    label: 'Project-focused',
    title: 'Lead with hands-on work.',
    description: 'Use a few well-chosen projects to explain what you made, how you approached the problem, and what changed because of your work.',
    tone: 'sage',
    resume: normalizeResume({
      title: 'Project-focused resume',
      layout: 'modern',
      contactInfo: { name: 'Jordan Lee', email: 'jordan.lee@example.com' },
      summary: 'Frontend developer who builds accessible web applications and documents the decisions behind them.',
      projects: [
        { title: 'Trail Notes', techStack: 'React · TypeScript', description: 'Built an offline journal for hiking routes with keyboard navigation and automatic draft saving.' },
        { title: 'Neighborhood Library', techStack: 'Node.js · PostgreSQL', description: 'Created a borrowing dashboard for a volunteer-run library and reduced the steps needed to check out a book.' },
      ],
      skillGroups: [
        { name: 'Frontend', skills: ['React', 'TypeScript', 'Accessibility'] },
        { name: 'Backend', skills: ['Node.js', 'SQL'] },
      ],
    }),
  },
  {
    id: 'role-specific',
    label: 'Role-specific',
    title: 'Make the fit easy to see.',
    description: 'Adjust the summary and choose examples that match the role. Keep separate versions in your workspace so you can find the right one when you apply.',
    tone: 'sand',
    resume: { ...sampleResume, layout: 'compact' },
  },
];
