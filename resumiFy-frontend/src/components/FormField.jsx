export default function FormField({ label, optional, multiline, ...props }) {
  return (
    <label className="editor-field">
      <span>{label}{optional && <small>optional</small>}</span>
      {multiline ? <textarea {...props} /> : <input {...props} />}
    </label>
  );
}