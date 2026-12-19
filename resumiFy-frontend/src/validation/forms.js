import * as Yup from 'yup';
import { durationError } from '../components/resume-builder/resumeDates.js';

export const passwordRules = [
  { label: 'At least 12 characters', test: (value) => Array.from(value).length >= 12 },
  { label: 'Uppercase and lowercase letters', test: (value) => /[A-Z]/.test(value) && /[a-z]/.test(value) },
  { label: 'A number and a symbol', test: (value) => /\d/.test(value) && /[^a-zA-Z0-9\s]/.test(value) },
];

export const emailSchema = Yup.string().trim().max(254, 'Use 254 characters or fewer.').email('Enter a valid email address.').matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address.').required('Enter your email address.');
export const nameSchema = Yup.string().trim().min(2, 'Enter at least 2 characters.').max(100, 'Use 100 characters or fewer.').required('Enter your name.');
export const strongPasswordSchema = Yup.string().required('Enter a password.')
  .test('length', 'Password is too long. Please use a shorter password.', (value) => !value || new TextEncoder().encode(value).length <= 72)
  .test('strength', 'Use 12+ characters, uppercase and lowercase letters, a number and a symbol.', (value) => !value || passwordRules.every((rule) => rule.test(value)));
export const loginSchema = Yup.object({
  email: emailSchema,
  password: Yup.string().required('Enter your password.').max(1024, 'Password is too long.'),
});
export const signupSchema = loginSchema.shape({
  name: nameSchema,
  password: strongPasswordSchema,
  confirmPassword: Yup.string().required('Confirm your password.').oneOf([Yup.ref('password')], 'Passwords must match.'),
});
export const contactSchema = Yup.object({
  name: nameSchema,
  email: emailSchema,
  message: Yup.string().trim().min(10, 'Enter at least 10 characters.').max(5000, 'Use 5,000 characters or fewer.').required('Enter your message.'),
});

export function isWebAddress(value) {
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(value) ? value : 'https://' + value);
    return ['http:', 'https:'].includes(url.protocol) && url.hostname.includes('.') && !url.username && !url.password;
  } catch { return false; }
}

export function resumeIssues(resume) {
  if (!resume) return [];
  const issues = [];
  function check(path, value, label, { required = false, max = 200, kind } = {}) {
    const text = String(value || '').trim();
    const section = path.split(/[.[]/)[0];
    let message = '';
    let missing = false;
    if (!text && required) { message = `Enter ${label.toLowerCase()}.`; missing = true; }
    else if (text.length > max) message = `${label}: use ${max.toLocaleString()} characters or fewer.`;
    else if (text && kind === 'email' && !emailSchema.isValidSync(text)) message = 'Enter a valid email address.';
    else if (text && kind === 'url' && !isWebAddress(text)) message = 'Enter a valid http or https web address.';
    else if (text && kind === 'phone' && (!/^[+\d\s().-]+$/.test(text) || text.replace(/\D/g, '').length < 7 || text.replace(/\D/g, '').length > 15)) message = 'Use a phone number with 7–15 digits.';
    else if (text && kind === 'duration') message = durationError(text);
    if (message) issues.push({ path, section, message, missing });
  }
  check('contactInfo.name', resume.contactInfo.name, 'Your full name', { required: true, max: 100 });
  check('contactInfo.email', resume.contactInfo.email, 'Your email address', { required: true, max: 254, kind: 'email' });
  check('contactInfo.phone', resume.contactInfo.phone, 'Phone number', { kind: 'phone' });
  for (const key of ['linkedin', 'github']) check('contactInfo.' + key, resume.contactInfo[key], key, { max: 500, kind: 'url' });
  check('summary', resume.summary, 'Summary', { max: 4000 });
  for (const [section, fields] of Object.entries({
    educationList: ['institute', 'degree', 'location', 'duration', 'score'],
    internships: ['company', 'role', 'duration', 'description'],
    projects: ['title', 'techStack', 'description', 'link'],
  })) {
    if (resume[section].length > 100) issues.push({ path: section, section, message: 'Use no more than 100 entries.', missing: false });
    resume[section].forEach((entry, index) => {
      const requiredFields = section === 'educationList' ? ['institute', 'degree'] : section === 'internships' ? ['company', 'role'] : ['title', 'description'];
      const labels = { institute: 'School or institution', degree: 'Degree', company: 'Company', role: 'Role', title: 'Project title', description: 'Description' };
      fields.forEach((field) => check(`${section}[${index}].${field}`, entry[field], labels[field] || field, {
        required: requiredFields.includes(field), max: field === 'description' ? 5000 : field === 'link' ? 500 : 200,
        kind: field === 'link' ? 'url' : field === 'duration' ? 'duration' : undefined,
      }));
    });
  }
  const groups = resume.skillGroups || [];
  if (groups.length > 25 || groups.reduce((total, group) => total + group.skills.length, 0) > 100) issues.push({ path: 'skillGroups', section: 'skillGroups', message: 'Use no more than 25 groups and 100 skills in total.', missing: false });
  groups.forEach((group, index) => {
    check(`skillGroups[${index}].name`, group.name, 'Group name', { required: true, max: 100 });
    if (!group.skills.length) issues.push({ path: `skillGroups[${index}].skills`, section: 'skillGroups', message: 'Add at least one skill, or remove this group.', missing: true });
    group.skills.forEach((skill, position) => check(`skillGroups[${index}].skills[${position}]`, skill, 'Skill', { required: true, max: 100 }));
  });
  for (const section of ['achievements']) {
    if (resume[section].length > 100) issues.push({ path: section, section, message: 'Use no more than 100 entries.', missing: false });
    resume[section].forEach((entry, index) => check(`${section}[${index}]`, entry, 'Achievement', { required: true, max: 1000 }));
  }
  return issues;
}
