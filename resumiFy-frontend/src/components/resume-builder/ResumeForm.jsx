import { Plus, Trash2 } from 'lucide-react';
import FormField from '../FormField';
import { asText } from './resumeData';

function Fields({ fields, value, onChange }) {
  return fields.map((field) => (
    <FormField
      key={field.name}
      {...field}
      value={asText(value[field.name])}
      onChange={(event) => onChange({ ...value, [field.name]: event.target.value })}
    />
  ));
}

function ListFields({ section, entries, onChange }) {
  const { fields, singular } = section;

  function update(index, value) {
    onChange(entries.map((entry, position) => position === index ? value : entry));
  }

  function remove(index) {
    onChange(entries.filter((_, position) => position !== index));
  }

  return (
    <>
      {entries.map((entry, index) => (
        <fieldset className="editor-entry" key={index}>
          <legend>{singular.charAt(0).toUpperCase() + singular.slice(1)} {index + 1}</legend>
          <div className="editor-entry-fields">
            {fields ? (
              <Fields fields={fields} value={entry} onChange={(value) => update(index, value)} />
            ) : (
              <FormField
                label={section.id === 'skills' ? 'Skill' : 'Achievement'}
                multiline={section.id === 'achievements'}
                rows={2}
                value={asText(entry)}
                onChange={(event) => update(index, event.target.value)}
              />
            )}
            <button className="button button-secondary remove-entry" type="button" aria-label={'Remove ' + singular + ' ' + (index + 1)} onClick={() => remove(index)}><Trash2 /> Remove</button>
          </div>
        </fieldset>
      ))}
      <button className="button button-secondary add-entry" type="button" onClick={() => onChange([...entries, fields ? {} : ''])}>
        <Plus /> Add {singular}
      </button>
    </>
  );
}

export default function ResumeForm({ section, value, onChange }) {
  return (
    <div className="editor-form">
      {section.id === 'contactInfo' ? (
        <Fields fields={section.fields} value={value} onChange={onChange} />
      ) : section.id === 'summary' ? (
        <FormField label="Summary" multiline rows={6} value={value} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <ListFields section={section} entries={value} onChange={onChange} />
      )}
    </div>
  );
}
