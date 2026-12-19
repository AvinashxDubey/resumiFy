import { asText, normalizeResume, resumeContent } from './resumeData';
import { resumeLayouts } from './resumeLayouts';

function clean(value) {
  return asText(value).trim();
}

function joined(values) {
  return values.map(clean).filter(Boolean).join(' · ');
}

function description(value) {
  const text = clean(value);
  if (!text) return [];
  const lines = text.split(/\r?\n/).filter((line) => line.trim());
  const bullet = /^\s*[-•]\s+/;
  return lines.every((line) => bullet.test(line))
    ? [{ type: 'bullets', items: lines.map((line) => line.replace(bullet, '').trim()) }]
    : [{ type: 'text', text }];
}

function projectLink(value) {
  const input = clean(value);
  if (!input) return [];
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(input) ? input : 'https://' + input);
    return ['https:', 'http:'].includes(url.protocol)
      ? [{ type: 'link', text: 'View project', url: url.href }]
      : [];
  } catch {
    return [];
  }
}

function entry(title, subtitle, date, blocks) {
  return { type: 'entry', title: clean(title), subtitle: clean(subtitle), date: clean(date), blocks };
}

export function buildResumeDocument(value) {
  const resume = normalizeResume(value);
  const { contactInfo, summary, internships, projects, educationList, skillGroups, achievements } = resumeContent(resume);
  const sections = [
    { title: 'Professional summary', blocks: description(summary) },
    { title: 'Internships', blocks: internships.map((item) => (
      entry(item.role, item.company, item.duration, description(item.description))
    )) },
    { title: 'Projects', blocks: projects.map((item) => (
      entry(item.title, item.techStack, '', [...description(item.description), ...projectLink(item.link)])
    )) },
    { title: 'Education', blocks: educationList.map((item) => (
      entry(item.degree, joined([item.institute, item.location]), item.duration,
        clean(item.score) ? [{ type: 'text', text: 'Score ' + clean(item.score) }] : [])
    )) },
    { title: 'Skills', blocks: skillGroups.map((group) => ({ type: 'text', text: [clean(group.name), group.skills.map(clean).filter(Boolean).join(', ')].filter(Boolean).join(': ') })) },
    { title: 'Achievements', blocks: achievements.length ? [{ type: 'bullets', items: achievements.map(clean) }] : [] },
  ];

  return {
    title: resume.title,
    name: clean(contactInfo.name) || 'Your name',
    contact: joined([contactInfo.email, contactInfo.phone, contactInfo.linkedin, contactInfo.github]),
    layoutId: resume.layout,
    layout: resumeLayouts[resume.layout],
    sections: sections.filter(({ blocks }) => blocks.some((block) => (
      block.type !== 'entry' || block.title || block.subtitle || block.date || block.blocks.length
    ))),
  };
}
