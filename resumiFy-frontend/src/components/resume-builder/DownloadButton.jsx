import { useState } from 'react';
import { ChevronDown, Download, FileText, LoaderCircle } from 'lucide-react';
import Disclosure from '../Disclosure';
import { downloadResume } from './downloadResume';

export default function DownloadButton({ resume, onError, validate }) {
  const [preparing, setPreparing] = useState(null);

  async function download(format) {
    if (preparing) return;
    if (validate && !validate()) return;
    setPreparing(format);
    onError('');
    try {
      await downloadResume(resume, format);
    } catch (error) {
      onError(error.code === 'RESUME_VALIDATION' ? error.message : 'We couldn’t prepare the download. Please try again.');
    } finally {
      setPreparing(null);
    }
  }

  return (
    <>
      <Disclosure
        className="resume-download"
        label="Download resume"
        trigger={
          <span className="button solid download-button">
            {preparing ? <LoaderCircle className="saving-spinner" aria-hidden="true" /> : <Download aria-hidden="true" />}
            {preparing ? 'Preparing…' : 'Download'} <ChevronDown aria-hidden="true" />
          </span>
        }
      >
        {(close) => (
          <>
            <button type="button" disabled={Boolean(preparing)} onClick={() => { close(true); download('pdf'); }}>
              <FileText aria-hidden="true" /> Download PDF
            </button>
            <button type="button" disabled={Boolean(preparing)} onClick={() => { close(true); download('docx'); }}>
              <FileText aria-hidden="true" /> Download Word (.docx)
            </button>
          </>
        )}
      </Disclosure>
      <span className="sr-only" role="status">{preparing ? 'Preparing ' + (preparing === 'pdf' ? 'PDF' : 'Word') + ' download' : ''}</span>
    </>
  );
}
