import { useEffect, useId, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { motion as Motion } from 'motion/react';
import AnimatedCollapse from '../animation/AnimatedCollapse';
import { formatDuration, months, parseDuration } from './resumeDates';

export default function DateRangeField({ label, value, onChange, error }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(() => parseDuration(value));
  const [active, setActive] = useState('start');
  const [year, setYear] = useState(new Date().getFullYear());
  const root = useRef(null);
  const trigger = useRef(null);
  const id = useId();
  const validYear = Number(year) >= 1900 && Number(year) <= 2100 && Number.isInteger(Number(year));
  const rangeError = draft.end && draft.start && draft.end < draft.start ? 'End date must be on or after the start date.' : '';
  useEffect(() => {
    if (!open) return;
    function dismiss(event) { if (!root.current.contains(event.target)) setOpen(false); }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);
  function close() { setOpen(false); trigger.current.focus(); }
  function choose(which) {
    setActive(which);
    setYear(Number(draft[which]?.slice(0, 4)) || new Date().getFullYear());
  }
  return (
    <Motion.div layout="position" className="editor-field date-range" ref={root} onBlur={(event) => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false); }} onKeyDown={(event) => { if (event.key === 'Escape' && open) { event.stopPropagation(); close(); } }}>
      <span id={id + '-label'}>{label}<small>optional</small></span>
      <button className="date-range-trigger" type="button" ref={trigger} aria-labelledby={id + '-label ' + id + '-value'} aria-expanded={open} aria-controls={id} aria-invalid={error ? true : undefined} aria-describedby={error ? id + '-error' : undefined} onClick={() => {
        if (!open) { const parsed = parseDuration(value); setDraft(parsed); setActive('start'); setYear(Number(parsed.start.slice(0, 4)) || new Date().getFullYear()); }
        setOpen(!open);
      }}><CalendarDays aria-hidden="true" /><span id={id + '-value'}>{value || 'Choose start and end months'}</span></button>
      <AnimatedCollapse show={Boolean(error)}><span className="field-error" id={id + '-error'}>{error}</span></AnimatedCollapse>
      <AnimatedCollapse show={open}><div className="calendar-card motion-surface" id={id} role="group" aria-label="Choose resume dates">
        <div className="calendar-heading"><strong>Choose dates</strong><button className="icon-button" type="button" aria-label="Close date picker" onClick={close}><X /></button></div>
        <div className="calendar-range-tabs" role="group" aria-label="Date to edit">
          <button type="button" aria-pressed={active === 'start'} onClick={() => choose('start')}>Start<span>{draft.start || 'Select month'}</span></button>
          <button type="button" aria-pressed={active === 'end'} disabled={draft.current} onClick={() => choose('end')}>End<span>{draft.current ? 'Present' : draft.end || 'Select month'}</span></button>
        </div>
        <div className="calendar-year"><button className="icon-button" type="button" aria-label="Previous year" disabled={!validYear || year <= 1900} onClick={() => setYear(Number(year) - 1)}><ChevronLeft /></button><label>Year<input type="number" min="1900" max="2100" value={year} onChange={(event) => setYear(event.target.value)} onBlur={() => { if (!validYear) setYear(new Date().getFullYear()); }} /></label><button className="icon-button" type="button" aria-label="Next year" disabled={!validYear || year >= 2100} onClick={() => setYear(Number(year) + 1)}><ChevronRight /></button></div>
        <div className="calendar-months" role="group" aria-label={`${active === 'start' ? 'Start' : 'End'} month in ${year}`}>
          {months.map((month, index) => { const date = `${year}-${String(index + 1).padStart(2, '0')}`; return <button key={month} type="button" disabled={!validYear} aria-label={month + ' ' + year} aria-pressed={draft[active] === date} onClick={() => { setDraft({ ...draft, [active]: date }); if (active === 'start' && !draft.current) setActive('end'); }}>{month}</button>; })}
        </div>
        <label className="calendar-current"><input type="checkbox" checked={draft.current} onChange={(event) => { setDraft({ ...draft, current: event.target.checked, end: '' }); setActive(event.target.checked ? 'start' : 'end'); }} />Currently studying or working here</label>
        <AnimatedCollapse show={Boolean(rangeError)}><p className="field-error" role="alert">{rangeError}</p></AnimatedCollapse>
        <div className="calendar-actions"><button className="button text-button" type="button" onClick={() => { onChange(''); close(); }}>Clear</button><button className="button solid" type="button" disabled={!draft.start || (!draft.end && !draft.current) || Boolean(rangeError)} onClick={() => { onChange(formatDuration(draft)); close(); }}>Apply dates</button></div>
      </div></AnimatedCollapse>
    </Motion.div>
  );
}
