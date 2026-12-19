const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const plainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const validEmail = (value) => typeof value === 'string' && value.trim().length <= 254 && emailPattern.test(value.trim());

function validateAuth(body, signup = false) {
  const errors = {};
  if (!plainObject(body)) return { form: 'Send a JSON object with your account details.' };
  if (!validEmail(body.email)) errors.email = 'Enter a valid email address.';
  if (typeof body.password !== 'string' || !body.password.length) errors.password = 'Enter your password.';
  else if (signup && Buffer.byteLength(body.password, 'utf8') > 72) errors.password = 'Password is too long. Please use a shorter password.';
  else if (signup && (Array.from(body.password).length < 12 || !/[a-z]/.test(body.password) || !/[A-Z]/.test(body.password) || !/\d/.test(body.password) || !/[^a-zA-Z0-9\s]/.test(body.password))) errors.password = 'Use 12+ characters, uppercase and lowercase letters, a number and a symbol.';
  else if (!signup && body.password.length > 1024) errors.password = 'Password is too long.';
  if (signup && (typeof body.name !== 'string' || body.name.trim().length < 2 || body.name.trim().length > 100)) errors.name = 'Enter a name between 2 and 100 characters.';
  return errors;
}

function validUrl(value) {
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(value) ? value : 'https://' + value);
    return ['http:', 'https:'].includes(url.protocol) && url.hostname.includes('.') && !url.username && !url.password;
  } catch { return false; }
}

function validateContact(body) {
  const errors = {};
  if (!plainObject(body)) return { form: 'Send a JSON object.' };
  if (typeof body.name !== 'string' || body.name.trim().length < 2 || body.name.trim().length > 100) errors.name = 'Enter a name between 2 and 100 characters.';
  if (!validEmail(body.email)) errors.email = 'Enter a valid email address.';
  if (typeof body.message !== 'string' || body.message.trim().length < 10 || body.message.trim().length > 5000) errors.message = 'Enter a message between 10 and 5,000 characters.';
  return errors;
}

function validateResume(body, creating = false) {
  const errors = {};
  if (!plainObject(body)) return { form: 'Send a JSON object.' };
  if (Object.keys(body).some((key) => key.startsWith('$') || key.includes('.'))) errors.form = 'Send resume fields without database operators.';
  if (creating && !validEmail(body.email)) errors.email = 'Enter a valid account email.';
  if (body.skills !== undefined) errors.skills = 'Use skillGroups with a name and skills list instead.';
  function text(path, value, max, kind) {
    if (value === undefined) return;
    if (typeof value === 'number' && Number.isFinite(value)) value = String(value);
    if (typeof value !== 'string') { errors[path] = 'Enter text for this field.'; return; }
    const trimmed = value.trim();
    if (value.length > max) errors[path] = `Use ${max} characters or fewer.`;
    else if (trimmed && kind === 'email' && !validEmail(trimmed)) errors[path] = 'Enter a valid email address.';
    else if (trimmed && kind === 'url' && !validUrl(trimmed)) errors[path] = 'Enter a valid http or https web address.';
    else if (trimmed && kind === 'phone' && (!/^[+\d\s().-]+$/.test(trimmed) || trimmed.replace(/\D/g, '').length < 7 || trimmed.replace(/\D/g, '').length > 15)) errors[path] = 'Use a phone number with 7–15 digits.';
    else if (kind === 'duration') {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const match = trimmed.match(/^([A-Z][a-z]{2}) (\d{4}) – ([A-Z][a-z]{2}) (\d{4})$/);
      if (match) {
        const start = Number(match[2]) * 12 + months.indexOf(match[1]);
        const end = Number(match[4]) * 12 + months.indexOf(match[3]);
        if (end < start) errors[path] = 'End date must be on or after the start date.';
      }
    }
  }
  text('title', body.title, 120);
  if (body.title !== undefined && typeof body.title === 'string' && !body.title.trim()) errors.title = 'Enter a resume title.';
  text('email', body.email, 254, 'email');
  text('summary', body.summary, 4000);
  if (body.skillGroups !== undefined) {
    if (!Array.isArray(body.skillGroups) || body.skillGroups.length > 25) errors.skillGroups = 'Use a list with no more than 25 skill groups.';
    else {
      let total = 0;
      body.skillGroups.forEach((group, index) => {
        const prefix = `skillGroups[${index}]`;
        if (!plainObject(group)) { errors[prefix] = 'Enter a valid skill group.'; return; }
        text(prefix + '.name', group.name, 100);
        if (typeof group.name !== 'string' || !group.name.trim()) errors[prefix + '.name'] = 'Enter a group name.';
        if (!Array.isArray(group.skills) || !group.skills.length || group.skills.length > 100) errors[prefix + '.skills'] = 'Add between 1 and 100 skills, or remove the group.';
        else {
          total += group.skills.length;
          group.skills.forEach((skill, position) => {
            const path = `${prefix}.skills[${position}]`;
            text(path, skill, 100);
            if (typeof skill !== 'string' || !skill.trim()) errors[path] = 'Enter a skill, or remove this field.';
          });
        }
      });
      if (total > 100) errors.skillGroups = 'Use no more than 100 skills in total.';
    }
  }
  if (body.layout !== undefined && !['classic', 'modern', 'compact'].includes(body.layout)) errors.layout = 'Choose an available resume layout.';
  if (body.updatedAt !== undefined && (typeof body.updatedAt !== 'string' || !Number.isFinite(Date.parse(body.updatedAt)))) errors.updatedAt = 'Enter a valid update date.';
  if (body.contactInfo !== undefined) {
    if (!plainObject(body.contactInfo)) errors.contactInfo = 'Enter contact details as an object.';
    else {
      for (const [field, max, kind] of [['name', 100], ['email', 254, 'email'], ['phone', 200, 'phone'], ['linkedin', 500, 'url'], ['github', 500, 'url']]) text('contactInfo.' + field, body.contactInfo[field], max, kind);
      for (const field of ['name', 'email']) if (typeof body.contactInfo[field] !== 'string' || !body.contactInfo[field].trim()) errors['contactInfo.' + field] = `Enter your ${field === 'name' ? 'full name' : 'email address'}.`;
    }
  }
  for (const [section, fields] of Object.entries({
    educationList: ['institute', 'degree', 'location', 'duration', 'score'],
    internships: ['company', 'role', 'duration', 'description'],
    projects: ['title', 'techStack', 'description', 'link'],
    achievements: null,
  })) {
    if (body[section] === undefined) continue;
    if (!Array.isArray(body[section]) || body[section].length > 100) { errors[section] = 'Use a list with no more than 100 entries.'; continue; }
    body[section].forEach((entry, index) => {
      const prefix = `${section}[${index}]`;
      if (!fields) {
        text(prefix, entry, 1000);
        if (typeof entry !== 'string' || !entry.trim()) errors[prefix] = 'Enter an achievement, or remove this entry.';
      }
      else if (!plainObject(entry)) errors[prefix] = 'Enter a valid resume entry.';
      else {
        for (const field of fields) text(prefix + '.' + field, entry[field] ?? undefined, field === 'description' ? 5000 : field === 'link' ? 500 : 200, field === 'link' ? 'url' : field === 'duration' ? 'duration' : undefined);
        const required = section === 'educationList' ? ['institute', 'degree'] : section === 'internships' ? ['company', 'role'] : ['title', 'description'];
        for (const field of required) if (typeof entry[field] !== 'string' || !entry[field].trim()) errors[prefix + '.' + field] = 'Complete this required field, or remove the entry.';
      }
    });
  }
  return errors;
}

module.exports = { validateAuth, validateContact, validateResume };
