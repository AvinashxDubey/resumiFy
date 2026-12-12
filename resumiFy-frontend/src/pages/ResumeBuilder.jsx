import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { ArrowLeft, ArrowRight, Eye, LoaderCircle, Minus, Pencil, Plus, Save } from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import AppDialog from '../components/AppDialog';
import ProfileDropdown from '../components/ProfileDropdown';
import DownloadButton from '../components/resume-builder/DownloadButton';
import ResumeSidebar from '../components/resume-builder/ResumeSidebar';
import ResumeForm from '../components/resume-builder/ResumeForm';
import ResumePreview from '../components/resume-builder/ResumePreview';
import { normalizeResume, resumeContent, sampleResume } from '../components/resume-builder/resumeData';
import { resumeExamples } from '../components/resume-builder/resumeExamples';
import { resumeLayouts } from '../components/resume-builder/resumeLayouts';
import { sections } from '../components/resume-builder/resumeSections';
import { getResumeById, updateResume } from '../api/api';
import { signOut } from '../state/store';

const demoKey = 'resumify:demo-resume';

function readDemo(storageKey, sample) {
  try {
    const saved = sessionStorage.getItem(storageKey);
    if (saved) return normalizeResume(JSON.parse(saved));
  } catch {
    return sample;
  }
  return sample;
}

function Editor({ resumeId, example }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isDemo = !resumeId;
  const storageKey = example ? demoKey + ':' + example.id : demoKey;
  const backPath = isDemo ? '/' : '/dashboard';
  const [resume, setResume] = useState(() => isDemo ? readDemo(storageKey, example?.resume || sampleResume) : null);
  const [savedResume, setSavedResume] = useState(resume);
  const [loadError, setLoadError] = useState('');
  const [retry, setRetry] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [downloadError, setDownloadError] = useState('');
  const [sectionId, setSectionId] = useState(sections[0].id);
  const [view, setView] = useState('edit');
  const [zoom, setZoom] = useState(100);
  const [exitAction, setExitAction] = useState(null);
  const heading = useRef(null);
  const focusHeading = useRef(false);
  const stage = useRef(null);

  const dirty = resume !== savedResume;
  const sectionIndex = sections.findIndex((section) => section.id === sectionId);
  const section = sections[sectionIndex];
  const nextSection = sections[sectionIndex + 1];

  useEffect(() => {
    if (!resumeId) return;
    const controller = new AbortController();
    getResumeById(resumeId, { signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        const loaded = normalizeResume(data);
        setResume(loaded);
        setSavedResume(loaded);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setLoadError(error.response?.status === 404 ? 'This resume could not be found.' : 'We couldn’t load this resume.');
      });
    return () => controller.abort();
  }, [resumeId, retry]);

  useEffect(() => {
    if (!dirty) return;
    function beforeUnload(event) {
      event.preventDefault();
      event.returnValue = '';
    }
    window.addEventListener('beforeunload', beforeUnload);
    return () => window.removeEventListener('beforeunload', beforeUnload);
  }, [dirty]);

  useEffect(() => {
    const previousTitle = document.title;
    if (resume?.title) document.title = resume.title + ' · resumiFy';
    return () => { document.title = previousTitle; };
  }, [resume?.title]);

  useEffect(() => {
    if (focusHeading.current) {
      heading.current?.focus();
      focusHeading.current = false;
    }
  }, [sectionId]);

  function handleBack(event) {
    if (dirty && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      setExitAction('back');
    }
  }

  function handleSignOut() {
    if (!isDemo && dirty) setExitAction('sign-out');
    else dispatch(signOut());
  }

  function selectSection(id, shouldFocus = false) {
    focusHeading.current = shouldFocus;
    setSectionId(id);
  }

  async function save() {
    if (!dirty || saving) return;
    const snapshot = resume;
    const data = resumeContent(snapshot);
    setSaving(true);
    setSaveError('');
    try {
      if (isDemo) {
        sessionStorage.setItem(storageKey, JSON.stringify({ ...data, title: snapshot.title }));
      } else {
        await updateResume(resumeId, { ...data, updatedAt: new Date().toISOString() });
      }
      setSavedResume(snapshot);
    } catch {
      setSaveError('We couldn’t save your changes. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  function changeZoom(step) {
    setZoom((value) => Math.min(150, Math.max(60, value + step)));
  }

  const saveLabel = saving ? 'Saving…' : saveError ? 'Save failed' : dirty ? 'Unsaved changes' : isDemo ? 'Demo resume' : 'All changes saved';

  return (
    <div className="builder" data-view={view}>
      <header className="builder-bar">
        <div className="builder-identity">
          <Link className="icon-button back-button" to={backPath} onClick={handleBack} aria-label={isDemo ? 'Back to home' : 'Back to my resumes'}><ArrowLeft /></Link>
          <span className="builder-divider" />
          <div className="builder-file">
            <Link className="editor-parent" to={backPath} onClick={handleBack}>{isDemo ? 'Home' : 'My resumes'}</Link>
            <div className="builder-name">{resume?.title || 'Resume editor'}</div>
          </div>
        </div>

        <div className="builder-controls">
          {resume && (
            <>
              <label className="resume-layout-control">
                <span>Layout</span>
                <select
                  aria-label="Resume layout"
                  value={resume.layout}
                  onChange={(event) => {
                    const layout = event.target.value;
                    setResume((current) => ({ ...current, layout }));
                  }}
                >
                  {Object.entries(resumeLayouts).map(([id, layout]) => <option key={id} value={id}>{layout.name}</option>)}
                </select>
              </label>
              <div className="builder-actions">
                <span role="status" className={['save-status', dirty && 'dirty', saving && 'is-saving'].filter(Boolean).join(' ')} title={isDemo ? 'Demo saves are stored in this tab.' : undefined}>
                  <span className="status-dot" /><span>{saveLabel}</span>
                </span>
                <button className="button button-secondary save-button" type="button" onClick={save} disabled={!dirty || saving} aria-busy={saving}>
                  {saving ? <LoaderCircle className="saving-spinner" aria-hidden="true" /> : <Save aria-hidden="true" />}
                  {saving ? 'Saving…' : 'Save'}
                </button>
                <DownloadButton resume={resume} onError={setDownloadError} />
              </div>
            </>
          )}
          <ProfileDropdown compact onSignOut={handleSignOut} />
        </div>
      </header>

      {!resume ? (
        <main className="builder-state">
          {loadError ? (
            <>
              <h1>{loadError}</h1>
              <button className="button button-secondary" type="button" onClick={() => { setLoadError(''); setRetry((value) => value + 1); }}>Try again</button>
            </>
          ) : <p role="status">Loading your resume…</p>}
        </main>
      ) : (
        <>
          <div className="mobile-tabs" role="group" aria-label="Editor view">
            <button type="button" aria-pressed={view === 'edit'} onClick={() => setView('edit')}><Pencil /> Edit resume</button>
            <button type="button" aria-pressed={view === 'preview'} onClick={() => setView('preview')}><Eye /> Preview</button>
          </div>
          {saveError && <p className="save-error error-message" role="alert">{saveError}</p>}
          {downloadError && <p className="save-error error-message" role="alert">{downloadError}</p>}

          <div className="builder-body">
            <ResumeSidebar sections={sections} selected={sectionId} onSelect={selectSection} />
            <main className="editor">
              <div className="editor-content section-enter" key={sectionId}>
                <div className="form-head">
                  <h1 ref={heading} tabIndex={-1}>{section.title}</h1>
                  <p>{section.description}</p>
                </div>
                <ResumeForm
                  section={section}
                  value={resume[section.id]}
                  onChange={(value) => setResume((current) => ({ ...current, [section.id]: value }))}
                />
                {nextSection && (
                  <div className="form-footer">
                    <button className="button button-secondary next-section" type="button" onClick={() => selectSection(nextSection.id, true)}>
                      Next: {nextSection.label} <ArrowRight />
                    </button>
                  </div>
                )}
              </div>
            </main>
            <aside className="preview-pane" aria-label="Resume preview">
              <div className="preview-bar">
                <div className="preview-title"><Eye /><strong>Live preview</strong></div>
                <div className="zoom-group" role="group" aria-label="Preview zoom">
                  <button className="icon-button" type="button" aria-label="Zoom out" onClick={() => changeZoom(-10)} disabled={zoom <= 60}><Minus /></button>
                  <button className="zoom-label" type="button" aria-label="Fit preview to width" onClick={() => {
                    setZoom(100);
                    stage.current?.scrollTo({ left: 0 });
                  }}>{zoom === 100 ? 'Fit' : zoom + '%'}</button>
                  <button className="icon-button" type="button" aria-label="Zoom in" onClick={() => changeZoom(10)} disabled={zoom >= 150}><Plus /></button>
                </div>
              </div>
              <div className="preview-stage" ref={stage}>
                <div className="editor-sheet" style={{ '--preview-zoom': zoom / 100 }}><ResumePreview resume={resume} /></div>
              </div>
            </aside>
          </div>
        </>
      )}

      {exitAction && (
        <AppDialog title={exitAction === 'sign-out' ? 'Sign out without saving?' : 'Leave without saving?'} onClose={() => setExitAction(null)}>
          <p>Any unsaved changes will be lost.</p>
          <div className="dialog-actions">
            <button className="button button-secondary" type="button" onClick={() => setExitAction(null)}>Keep editing</button>
            <button className="button danger" type="button" onClick={() => {
              if (exitAction === 'sign-out') dispatch(signOut());
              else navigate(backPath);
            }}>{exitAction === 'sign-out' ? 'Sign out' : 'Leave editor'}</button>
          </div>
        </AppDialog>
      )}
    </div>
  );
}

export default function ResumeBuilder() {
  const { id } = useParams();
  const [search] = useSearchParams();
  const example = id ? undefined : resumeExamples.find((item) => item.id === search.get('example'));
  return <Editor key={id || example?.id || 'demo'} resumeId={id} example={example} />;
}
