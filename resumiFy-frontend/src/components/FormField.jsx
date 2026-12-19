import { useId } from 'react';
import { motion as Motion } from 'motion/react';
import AnimatedCollapse from './animation/AnimatedCollapse';
import './FormControls.css';

export default function FormField({ label, optional, multiline, error, hint, ...props }) {
  const id = useId();
  const descriptionId = id + '-description';
  const inputProps = { ...props, 'aria-invalid': error ? true : undefined, 'aria-describedby': error || hint ? descriptionId : props['aria-describedby'] };
  return (
    <Motion.label layout="position" className="editor-field">
      <span>{label}{optional && <small>optional</small>}</span>
      {multiline ? <textarea {...inputProps} /> : <input {...inputProps} />}
      <AnimatedCollapse show={Boolean(error || hint)}><span id={descriptionId} className={error ? 'field-error' : 'field-hint'}>{error || hint}</span></AnimatedCollapse>
    </Motion.label>
  );
}
