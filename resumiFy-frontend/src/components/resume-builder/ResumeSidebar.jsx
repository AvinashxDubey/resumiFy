import { useEffect, useRef } from 'react';

export default function ResumeSidebar({ sections, selected, onSelect }) {
  const nav = useRef(null);

  useEffect(() => {
    const list = nav.current;
    if (list.scrollWidth > list.clientWidth) {
      list.querySelector('[aria-current="step"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }, [selected]);

  return (
    <aside className="section-sidebar">
      <h2>Resume sections</h2>
      <nav className="section-nav" ref={nav} aria-label="Resume sections">
        {sections.map((section) => (
          <button
            key={section.id}
            type="button"
            className={section.id === selected ? 'section active' : 'section'}
            aria-current={section.id === selected ? 'step' : undefined}
            onClick={() => onSelect(section.id)}
          >
            <section.icon /><span>{section.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}
