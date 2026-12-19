import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion as Motion } from 'motion/react';
import LayoutItem from '../components/animation/LayoutItem';
import AnimatedCollapse from '../components/animation/AnimatedCollapse';
import Disclosure from '../components/Disclosure';
import { useDispatch } from 'react-redux';
import { ArrowLeft, ArrowRight, Eye, LoaderCircle, Minus, Pencil, Plus, Save } from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import AppDialog from '../components/AppDialog';
import FormField from '../components/FormField';
import ProfileDropdown from '../components/ProfileDropdown';
import StyledSelect from '../components/StyledSelect';
import { resumeIssues } from '../validation/forms';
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
  const [validationAttempts, setValidationAttempts] = useState(0);
  const [downloadError, setDownloadError] = useState('');
  const [sectionId, setSectionId] = useState(sections[0].id);
  const [view, setView] = useState('edit');
  const [zoom, setZoom] = useState(100);
  const [exitAction, setExitAction] = useState(null);
  const [renameOpen, setRenameOpen] = useState(false);
  const [renameTitle, setRenameTitle] = useState('');
  const [renameError, setRenameError] = useState('');
  const [renaming, setRenaming] = useState(false);
  const renameInput = useRef(null);
  const heading = useRef(null);
  const editor = useRef(null);
  const focusInvalid = useRef(false);
  const focusInvalidField = useCallback(() => {
    if (!focusInvalid.current) return;
    const field = Array.from(editor.current?.querySelectorAll('[aria-invalid="true"]') || []).find((element) => !element.closest('[inert]'));
    if (field) { field.focus(); field.scrollIntoView?.({ block: 'center' }); focusInvalid.current = false; }
  }, []);
  const focusHeading = useRef(false);
  const attachHeading = useCallback((element) => {
    heading.current = element;
    if (element && focusHeading.current) { element.focus(); focusHeading.current = false; }
  }, []);
  const stage = useRef(null);

  const dirty = resume !== savedResume;
  const issues = resumeIssues(resume);
  const visibleIssues = issues.filter((issue) => validationAttempts > 0 || !issue.missing);
  const sectionIndex = sections.findIndex((section) => section.id === sectionId);
  const section = sections[sectionIndex];
  const nextSection = sections[sectionIndex + 1];

  useEffect(() => { focusInvalidField(); }, [validationAttempts, sectionId, focusInvalidField]);
  useEffect(() => { if (renameOpen) { renameInput.current?.focus(); renameInput.current?.select(); } }, [renameOpen]);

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
    if (saving) return;
    if (issues.length) {
      setValidationAttempts((count) => count + 1);
      focusInvalid.current = true;
      setSaveError('Complete the highlighted required fields, or remove any empty entries, before saving.');
      selectSection(issues[0].section);
      setView('edit');
      return;
    }
    if (!dirty) return;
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
    } catch (error) {
      setSaveError(error.response?.data?.message || 'We couldn’t save your changes. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  function changeZoom(step) {
    setZoom((value) => Math.min(150, Math.max(60, value + step)));
  }

  async function rename(event) {
    event.preventDefault();
    if (renaming || saving) return;
    const title = renameTitle.trim();
    if (!title || title.length > 120) {
      setRenameError(!title ? 'Enter a name for this resume.' : 'Use 120 characters or fewer.');
      renameInput.current?.focus();
      return;
    }
    if (title === resume.title) { setRenameOpen(false); return; }
    setRenaming(true);
    setRenameError('');
    try {
      if (isDemo) sessionStorage.setItem(storageKey, JSON.stringify({ ...savedResume, title }));
      else await updateResume(resumeId, { title, updatedAt: new Date().toISOString() });
      const renamed = { ...resume, title };
      setResume(renamed);
      setSavedResume(savedResume === resume ? renamed : { ...savedResume, title });
      setRenameOpen(false);
    } catch (error) {
      setRenameError(error.response?.data?.errors?.title || error.response?.data?.message || 'We couldn’t rename this resume. Please try again.');
    } finally {
      setRenaming(false);
    }
  }

  const saveLabel = saving ? 'Saving…' : saveError ? 'Save failed' : dirty ? 'Unsaved changes' : isDemo ? 'Demo resume' : 'All changes saved';

  return (
    <LayoutItem className="builder" data-view={view}>
      <header className="builder-bar">
        <div className="builder-identity">
          <Link className="icon-button back-button" to={backPath} onClick={handleBack} aria-label={isDemo ? 'Back to home' : 'Back to my resumes'}><ArrowLeft /></Link>
          <span className="builder-divider" />
          <div className="builder-file">
            <Link className="editor-parent" to={backPath} onClick={handleBack}>{isDemo ? 'Home' : 'My resumes'}</Link>
            {resume ? <button className="builder-name builder-rename" type="button" aria-label={'Rename resume: ' + resume.title} aria-haspopup="dialog" disabled={saving || renaming} onClick={() => { setRenameTitle(resume.title); setRenameError(''); setRenameOpen(true); }}><span>{resume.title}</span><Pencil aria-hidden="true" /></button> : <div className="builder-name">Resume editor</div>}
          </div>
        </div>

        <div className="builder-controls">
          {resume && (
            <>
              <div className="resume-layout-control">
                <span>Layout</span>
                <StyledSelect
                  label="Resume layout"
                  value={resume.layout}
                  onChange={(layout) => {
                    setResume((current) => ({ ...current, layout }));
                  }}
                  options={Object.entries(resumeLayouts).map(([id, layout]) => ({ value: id, label: layout.name }))}
                />
              </div>
              <div className="builder-actions">
                <span role="status" className={['save-status', dirty && 'dirty', saving && 'is-saving'].filter(Boolean).join(' ')} title={isDemo ? 'Demo saves are stored in this tab.' : undefined}>
                  <span className="status-dot" /><span>{saveLabel}</span>
                </span>
                <button className="button button-secondary save-button" type="button" onClick={save} disabled={(!dirty && !issues.length) || saving || renaming} aria-busy={saving}>
                  {saving ? <LoaderCircle className="saving-spinner" aria-hidden="true" /> : <Save aria-hidden="true" />}
                  {saving ? 'Saving…' : 'Save'}
                </button>
                <DownloadButton resume={resume} onError={setDownloadError} validate={() => {
                  if (!issues.length) return true;
                  setValidationAttempts((count) => count + 1);
                  focusInvalid.current = true;
                  setDownloadError('Review the highlighted fields before downloading your resume.');
                  selectSection(issues[0].section, true);
                  setView('edit');
                  return false;
                }} />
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
          <AnimatedCollapse show={Boolean(saveError)}><p className="save-error error-message" role="alert">{saveError}</p></AnimatedCollapse>
          <AnimatedCollapse show={Boolean(downloadError)}><p className="save-error error-message" role="alert">{downloadError}</p></AnimatedCollapse>

          <LayoutGroup><div className="builder-body">
            <ResumeSidebar sections={sections} selected={sectionId} onSelect={selectSection} />
            <Motion.main ref={editor} layoutScroll className="editor">
              <AnimatePresence initial={false} mode="wait">
              <LayoutItem className="editor-content editor-content-motion" key={sectionId} onAnimationComplete={focusInvalidField}>
                <div className="form-head">
                  <h1 ref={attachHeading} tabIndex={-1}>{section.title}</h1>
                  <p>{section.description}</p>
                </div>
                <ResumeForm
                  section={section}
                  value={resume[section.id]}
                  issues={visibleIssues}
                  onChange={(value) => { setResume((current) => ({ ...current, [section.id]: value })); setSaveError(''); setDownloadError(''); }}
                />
                {nextSection && (
                  <Motion.div layout="position" className="form-footer">
                    <button className="button button-secondary next-section" type="button" onClick={() => selectSection(nextSection.id, true)}>
                      Next: {nextSection.label} <ArrowRight />
                    </button>
                  </Motion.div>
                )}
              </LayoutItem>
              </AnimatePresence>
            </Motion.main>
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
              {issues.length > 0 && <Disclosure inline className="preview-validation" label="Resume details to review" trigger={<>{issues.length} {issues.length === 1 ? 'detail' : 'details'} to review before saving</>}><ul>{issues.map((issue) => <li key={issue.path}><button type="button" onClick={() => { setValidationAttempts((count) => count + 1); focusInvalid.current = true; selectSection(issue.section); setView('edit'); }}>{sections.find((item) => item.id === issue.section)?.label}: {issue.message}</button></li>)}</ul><p>Complete required fields or remove empty entries before saving.</p></Disclosure>}
              {issues.length === 0 && <p className="preview-validation preview-valid" role="status">Ready to export</p>}
              <Motion.div layoutScroll className="preview-stage" ref={stage}>
                <div className="editor-sheet" style={{ '--preview-zoom': zoom / 100 }}><ResumePreview resume={resume} animated /></div>
              </Motion.div>
            </aside>
          </div></LayoutGroup>
        </>
      )}

      <AnimatePresence>{renameOpen && (
        <AppDialog title="Rename resume" busy={renaming} onClose={() => { if (!renaming) setRenameOpen(false); }}>
          <form className="dialog-form" onSubmit={rename} noValidate>
            <FormField label="Resume name" name="title" ref={renameInput} value={renameTitle} onChange={(event) => { setRenameTitle(event.target.value); setRenameError(''); }} error={renameError} maxLength={120} required autoFocus disabled={renaming} />
            <p className="field-hint">This name is also used for your downloaded files.</p>
            <div className="dialog-actions">
              <button className="button button-secondary" type="button" disabled={renaming} onClick={() => setRenameOpen(false)}>Cancel</button>
              <button className="button solid" type="submit" disabled={renaming}>{renaming ? 'Saving…' : 'Save name'}</button>
            </div>
          </form>
        </AppDialog>
      )}</AnimatePresence>

      <AnimatePresence>{exitAction && (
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
      )}</AnimatePresence>
    </LayoutItem>
  );
}

export default function ResumeBuilder() {
  const { id } = useParams();
  const [search] = useSearchParams();
  const example = id ? undefined : resumeExamples.find((item) => item.id === search.get('example'));
  return <Editor key={id || example?.id || 'demo'} resumeId={id} example={example} />;
}
