import { useState } from 'react';
import { Check, Eye, EyeOff } from 'lucide-react';
import FormField from './FormField';
import { passwordRules } from '../validation/forms';

export default function PasswordField({ strength = false, ...props }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="password-field">
      <div className="password-input">
        <FormField {...props} type={visible ? 'text' : 'password'} />
        <button className="password-toggle icon-button" type="button" aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? <EyeOff /> : <Eye />}</button>
      </div>
      {strength && <ul className="password-rules" aria-label="Password requirements">{passwordRules.map((rule) => (
        <li key={rule.label} className={rule.test(props.value || '') ? 'is-met' : ''}><Check aria-hidden="true" />{rule.label}{rule.test(props.value || '') && <span className="sr-only"> — met</span>}</li>
      ))}</ul>}
    </div>
  );
}
