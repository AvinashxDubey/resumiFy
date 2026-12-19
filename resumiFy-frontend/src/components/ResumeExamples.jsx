import { useId, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion as Motion } from 'motion/react';
import LayoutItem from './animation/LayoutItem';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import ResumePreview from './resume-builder/ResumePreview';
import { resumeExamples } from './resume-builder/resumeExamples';
import { resumeLayouts } from './resume-builder/resumeLayouts';

export default function ResumeExamples() {
  const [index, setIndex] = useState(0);
  const pointer = useRef(null);
  const groupId = useId();
  const example = resumeExamples[index];
  const count = resumeExamples.length;

  function move(direction) {
    setIndex((previous) => (previous + direction + count) % count);
  }

  function handleKeys(event) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  }

  return (
    <section className="resume-examples" id="examples" aria-roledescription="carousel" aria-labelledby="examples-title">
      <header className="landing-section-heading examples-heading" data-scroll-reveal>
        <div>
          <h2 id="examples-title">Find your starting point.</h2>
          <p>Compare three layouts using editable examples, then open one to make it your own.</p>
        </div>
      </header>

      <div className="example-frame" data-scroll-reveal>
        <LayoutGroup id={groupId}>
        <div className="example-options" role="group" aria-label="Choose a resume example" onKeyDown={handleKeys}>
          {resumeExamples.map((item, itemIndex) => (
            <button
              type="button"
              className="motion-tab"
              key={item.id}
              aria-pressed={itemIndex === index}
              onClick={() => setIndex(itemIndex)}
            >
              {itemIndex === index && <Motion.span layoutId="active-example" className="example-indicator" aria-hidden="true" />}
              {item.label}
            </button>
          ))}
        </div>
        <Motion.div layout><AnimatePresence initial={false} mode="wait">
        <LayoutItem className="example-slide" key={example.id} role="group" aria-roledescription="slide" aria-label={(index + 1) + ' of ' + count + ': ' + example.label}>
          <div className="example-copy">
            <p className="example-layout-name">{resumeLayouts[example.resume.layout].name} layout</p>
            <h3>{example.title}</h3>
            <p>{example.description}</p>
            <Link className="button button-secondary" to={'/demo?example=' + example.id}>Try this example <ArrowRight /></Link>
          </div>
          <div
            className={'example-visual example-' + example.tone}
            aria-hidden="true"
            onPointerDown={(event) => {
              if (!['touch', 'pen'].includes(event.pointerType)) return;
              pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerUp={(event) => {
              const start = pointer.current;
              pointer.current = null;
              if (start?.id !== event.pointerId) return;
              const dx = event.clientX - start.x;
              const dy = event.clientY - start.y;
              if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
            }}
            onPointerCancel={() => { pointer.current = null; }}
          >
            <div className="example-paper"><ResumePreview resume={example.resume} decorative /></div>
          </div>
        </LayoutItem>
        </AnimatePresence></Motion.div>
        </LayoutGroup>
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">Example {index + 1} of {count}: {example.label}</p>
    </section>
  );
}
