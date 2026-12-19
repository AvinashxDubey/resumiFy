import { Check, ChevronDown } from 'lucide-react';
import Disclosure from './Disclosure';

export default function StyledSelect({ label, value, options, onChange }) {
  const selected = options.find((option) => option.value === value);
  return <Disclosure className="styled-select" label={label} trigger={<span className="select-trigger"><span>{selected?.label}</span><ChevronDown aria-hidden="true" /></span>}>
    {(close) => <div role="group" aria-label={label}>{options.map((option) => <button type="button" key={option.value} aria-pressed={option.value === value} onClick={() => { onChange(option.value); close(true); }}><span>{option.label}</span>{option.value === value && <Check aria-hidden="true" />}</button>)}</div>}
  </Disclosure>;
}
