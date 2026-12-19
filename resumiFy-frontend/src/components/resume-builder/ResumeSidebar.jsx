import { useEffect, useId, useRef } from 'react';
import { LayoutGroup, motion as Motion } from 'motion/react';

export default function ResumeSidebar({ sections, selected, onSelect }) {
  const nav = useRef(null);
  const groupId = useId();

  useEffect(() => {
    const list = nav.current;
    if (list.scrollWidth > list.clientWidth) {
      list.querySelector('[aria-current="step"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }, [selected]);

  return (
    <aside className="section-sidebar">
      <h2>Resume sections</h2>
      <LayoutGroup id={groupId}><Motion.nav layoutScroll className="section-nav" ref={nav} aria-label="Resume sections">
        {sections.map((section) => (
          <button
            key={section.id}
            type="button"
            className={section.id === selected ? 'section active motion-tab' : 'section motion-tab'}
            aria-current={section.id === selected ? 'step' : undefined}
            onClick={() => onSelect(section.id)}
          >
            {section.id === selected && <Motion.span className="section-indicator" layoutId="active-section" aria-hidden="true" />}
            <section.icon /><span>{section.label}</span>
          </button>
        ))}
      </Motion.nav></LayoutGroup>
    </aside>
  );
}
