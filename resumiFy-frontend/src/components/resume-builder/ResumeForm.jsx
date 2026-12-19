import { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion as Motion } from 'motion/react';
import { Plus, Trash2 } from 'lucide-react';
import LayoutItem from '../animation/LayoutItem';
import FormField from '../FormField';
import DateRangeField from './DateRangeField';
import { asText } from './resumeData';

function Fields({ fields, value, onChange, prefix, issues }) {
  return fields.map((field) => field.name === 'duration' ? (
    <DateRangeField key={field.name} label={field.label} value={asText(value[field.name])} error={issues.find((issue) => issue.path === prefix + '.' + field.name)?.message} onChange={(duration) => onChange({ ...value, duration })} />
  ) : (
    <FormField
      key={field.name}
      {...field}
      error={issues.find((issue) => issue.path === prefix + '.' + field.name)?.message}
      value={asText(value[field.name])}
      onChange={(event) => onChange({ ...value, [field.name]: event.target.value })}
    />
  ));
}

function ListFields({ section, entries, onChange, issues }) {
  const { fields, singular } = section;
  // UI-only identities survive edits and removals without adding fields to saved resumes.
  const [rowIds, setRowIds] = useState(() => entries.map(() => crypto.randomUUID()));

  function update(index, value) {
    onChange(entries.map((entry, position) => position === index ? value : entry));
  }

  function remove(index) {
    setRowIds((ids) => ids.filter((_, position) => position !== index));
    onChange(entries.filter((_, position) => position !== index));
  }

  return (
    <>
      <AnimatePresence initial={false} mode="popLayout">
      {entries.map((entry, index) => (
        <LayoutItem as="fieldset" className="editor-entry" key={rowIds[index]}>
          <legend>{singular.charAt(0).toUpperCase() + singular.slice(1)} {index + 1}</legend>
          <div className="editor-entry-fields">
            {fields ? (
              <Fields fields={fields} value={entry} prefix={`${section.id}[${index}]`} issues={issues} onChange={(value) => update(index, value)} />
            ) : (
              <FormField
                label="Achievement"
                multiline={section.id === 'achievements'}
                rows={2}
                value={asText(entry)}
                error={issues.find((issue) => issue.path === `${section.id}[${index}]`)?.message}
                onChange={(event) => update(index, event.target.value)}
              />
            )}
            <button className="button button-secondary remove-entry" type="button" aria-label={'Remove ' + singular + ' ' + (index + 1)} onClick={() => remove(index)}><Trash2 /> Remove</button>
          </div>
        </LayoutItem>
      ))}
      </AnimatePresence>
      <Motion.button layout="position" className="button button-secondary add-entry" type="button" onClick={() => { setRowIds((ids) => [...ids, crypto.randomUUID()]); onChange([...entries, fields ? {} : '']); }}>
        <Plus /> Add {singular}
      </Motion.button>
    </>
  );
}

function SkillGroup({ group, index, onChange, onRemove, issues, ref }) {
  const [ids, setIds] = useState(() => group.skills.map(() => crypto.randomUUID()));
  const prefix = `skillGroups[${index}]`;
  const error = (path) => issues.find((issue) => issue.path === path)?.message;
  return <LayoutItem ref={ref} as="fieldset" className="editor-entry">
    <legend>Skill group {index + 1}</legend>
    <div className="editor-entry-fields">
      <FormField label="Group name" placeholder="e.g. Backend" required maxLength={100} value={group.name} error={error(prefix + '.name')} onChange={(event) => onChange({ ...group, name: event.target.value })} />
      <AnimatePresence initial={false} mode="popLayout">{group.skills.map((skill, position) => <LayoutItem className="skill-value-row" key={ids[position]}>
        <FormField label={'Skill ' + (position + 1)} required maxLength={100} value={skill} error={error(`${prefix}.skills[${position}]`)} onChange={(event) => onChange({ ...group, skills: group.skills.map((value, i) => i === position ? event.target.value : value) })} />
        <button className="icon-button" type="button" aria-label={'Remove skill ' + (position + 1) + ' from group ' + (index + 1)} onClick={() => { setIds((values) => values.filter((_, i) => i !== position)); onChange({ ...group, skills: group.skills.filter((_, i) => i !== position) }); }}><Trash2 /></button>
      </LayoutItem>)}</AnimatePresence>
      {error(prefix + '.skills') && <p className="field-error" role="alert">{error(prefix + '.skills')}</p>}
      <Motion.button layout="position" className="button button-secondary" type="button" aria-invalid={error(prefix + '.skills') ? true : undefined} disabled={group.skills.length >= 100} onClick={() => { setIds((values) => [...values, crypto.randomUUID()]); onChange({ ...group, skills: [...group.skills, ''] }); }}><Plus /> Add skill</Motion.button>
      <button className="button button-secondary remove-entry" type="button" aria-label={'Remove skill group ' + (index + 1)} onClick={onRemove}><Trash2 /> Remove group</button>
    </div>
  </LayoutItem>;
}

function SkillGroups({ groups, onChange, issues }) {
  const [ids, setIds] = useState(() => groups.map(() => crypto.randomUUID()));
  return <>
    <AnimatePresence initial={false} mode="popLayout">{groups.map((group, index) => <SkillGroup key={ids[index]} group={group} index={index} issues={issues} onChange={(value) => onChange(groups.map((entry, i) => i === index ? value : entry))} onRemove={() => { setIds((values) => values.filter((_, i) => i !== index)); onChange(groups.filter((_, i) => i !== index)); }} />)}</AnimatePresence>
    <Motion.button layout="position" className="button button-secondary add-entry" type="button" disabled={groups.length >= 25} onClick={() => { setIds((values) => [...values, crypto.randomUUID()]); onChange([...groups, { name: '', skills: [''] }]); }}><Plus /> Add skill group</Motion.button>
  </>;
}

export default function ResumeForm({ section, value, onChange, issues = [] }) {
  return (
    <LayoutGroup><Motion.div layout="position" className="editor-form">
      {section.id === 'skillGroups' ? <SkillGroups groups={value} onChange={onChange} issues={issues} /> : section.id === 'contactInfo' ? (
        <Fields fields={section.fields} value={value} prefix="contactInfo" issues={issues} onChange={onChange} />
      ) : section.id === 'summary' ? (
        <FormField label="Summary" multiline rows={6} value={value} error={issues.find((issue) => issue.path === 'summary')?.message} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <ListFields section={section} entries={value} onChange={onChange} issues={issues} />
      )}
    </Motion.div></LayoutGroup>
  );
}
