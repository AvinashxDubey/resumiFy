import { forwardRef } from 'react';
import { Ellipsis, Pencil, Trash2 } from 'lucide-react';
import LayoutItem from '../animation/LayoutItem';
import { Link } from 'react-router-dom';
import Disclosure from '../Disclosure';
import ResumePreview from './ResumePreview';

const dateFormat = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

const ResumeCard = forwardRef(function ResumeCard({ resume, index, onAction }, ref) {
  const resumeLink = '/resume-builder/' + resume._id;
  const title = resume.title?.trim() || 'Untitled resume';
  const date = resume.updatedAt && new Date(resume.updatedAt);
  const dateLabel = date && !Number.isNaN(date.getTime()) ? dateFormat.format(date) : null;

  return (
    <LayoutItem as="article" ref={ref} className="resume-card">
      <Link className={'card-art ' + (index % 2 === 0 ? 'clay' : 'sage')} to={resumeLink} aria-label={'Open ' + title}>
        <div className="card-document"><ResumePreview resume={resume} decorative /></div>
      </Link>
      <div className="card-info">
        <div className="card-title">
          <Link to={resumeLink}>{title}</Link>
          {dateLabel && <p>Edited {dateLabel}</p>}
        </div>
        <Disclosure className="card-menu" label={'Options for ' + title} trigger={<Ellipsis />}>
          {(close) => (
            <>
              <button type="button" onClick={() => { close(true); onAction('rename', resume); }}><Pencil /> Rename</button>
              <button type="button" className="danger-text" onClick={() => { close(true); onAction('delete', resume); }}><Trash2 /> Delete</button>
            </>
          )}
        </Disclosure>
      </div>
    </LayoutItem>
  );
});

export default ResumeCard;
