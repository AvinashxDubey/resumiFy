import { buildResumeDocument } from './resumeDocument';
import { letterWidth } from './resumeLayouts';

function DocumentBlock({ block, decorative }) {
  switch (block.type) {
    case 'entry':
      return (
        <div className="document-item">
          {(block.title || block.date) && (
            <div className="document-subtitle">
              <span>{block.title}</span>{block.date && <small>{block.date}</small>}
            </div>
          )}
          {block.subtitle && <p>{block.subtitle}</p>}
          {block.blocks.map((item, index) => <DocumentBlock key={index} block={item} decorative={decorative} />)}
        </div>
      );
    case 'bullets':
      return <ul>{block.items.map((item, index) => <li key={index}>{item}</li>)}</ul>;
    case 'link':
      return decorative ? null : <p><a className="document-link" href={block.url} target="_blank" rel="noreferrer">{block.text}</a></p>;
    default:
      return <p className="document-description">{block.text}</p>;
  }
}

export default function ResumePreview({ resume, decorative = false }) {
  const { name, contact, layout, layoutId, sections } = buildResumeDocument(resume);
  const width = letterWidth - 2 * layout.marginX;
  const scale = (points) => (100 * points / width) + 'cqw';
  const style = {
    '--document-accent': layout.accent,
    '--document-title-color': layout.titleColor,
    '--document-rule-color': layout.ruleColor,
    '--document-inset-x': (100 * layout.marginX / letterWidth) + '%',
    '--document-inset-y': (100 * layout.marginY / letterWidth) + '%',
    '--document-name-size': scale(layout.nameSize),
    '--document-body-size': scale(layout.bodySize),
    '--document-label-size': scale(layout.sectionSize),
    '--document-section-gap': scale(layout.sectionGap),
    '--document-entry-gap': scale(layout.entryGap),
  };

  return (
    <article className="resume-document" data-layout={layoutId} style={style} aria-hidden={decorative || undefined}>
      <header className="document-header">
        <h2>{name}</h2>
        {contact && <p className="document-contact">{contact}</p>}
      </header>
      {sections.map(({ title, blocks }) => (
        <section className="document-section" key={title}>
          <h3>{title}</h3>
          {blocks.map((block, index) => <DocumentBlock key={index} block={block} decorative={decorative} />)}
        </section>
      ))}
    </article>
  );
}
