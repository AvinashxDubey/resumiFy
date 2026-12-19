import { motion as Motion } from 'motion/react';
import { buildResumeDocument } from './resumeDocument';
import { letterWidth } from './resumeLayouts';

function DocumentBlock({ block, decorative, animated }) {
  const Entry = animated ? Motion.div : 'div';
  switch (block.type) {
    case 'entry':
      return (
        <Entry layout={animated ? 'position' : undefined} className="document-item">
          {(block.title || block.date) && (
            <div className="document-subtitle">
              <span>{block.title}</span>{block.date && <small>{block.date}</small>}
            </div>
          )}
          {block.subtitle && <p>{block.subtitle}</p>}
          {block.blocks.map((item, index) => <DocumentBlock key={index} block={item} decorative={decorative} animated={animated} />)}
        </Entry>
      );
    case 'bullets':
      return <ul>{block.items.map((item, index) => <li key={index}>{item}</li>)}</ul>;
    case 'link':
      return decorative ? null : <p><a className="document-link" href={block.url} target="_blank" rel="noreferrer">{block.text}</a></p>;
    default:
      return <p className="document-description">{block.text}</p>;
  }
}

export default function ResumePreview({ resume, decorative = false, animated = false }) {
  const Article = animated ? Motion.article : 'article';
  const Header = animated ? Motion.header : 'header';
  const Section = animated ? Motion.section : 'section';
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
    <Article layout={animated ? 'position' : undefined} className="resume-document" data-layout={layoutId} style={style} aria-hidden={decorative || undefined}>
      <Header layout={animated ? 'position' : undefined} className="document-header">
        <h2>{name}</h2>
        {contact && <p className="document-contact">{contact}</p>}
      </Header>
      {sections.map(({ title, blocks }) => (
        <Section layout={animated ? 'position' : undefined} className="document-section" key={title}>
          <h3>{title}</h3>
          {blocks.map((block, index) => <DocumentBlock key={index} block={block} decorative={decorative} animated={animated} />)}
        </Section>
      ))}
    </Article>
  );
}
