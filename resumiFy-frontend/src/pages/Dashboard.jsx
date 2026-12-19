import { useEffect, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion as Motion } from 'motion/react';
import LayoutItem from '../components/animation/LayoutItem';
import { ArrowDownUp, CircleHelp, FileText, Plus, Search } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import AppDialog from '../components/AppDialog';
import Brand from '../components/Brand';
import FormField from '../components/FormField';
import StyledSelect from '../components/StyledSelect';
import ProfileDropdown from '../components/ProfileDropdown';
import ResumeCard from '../components/resume-builder/ResumeCard';
import { createResume, deleteResume, getResumesByEmail, updateResume } from '../api/api';

export default function Dashboard({ user }) {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [status, setStatus] = useState('loading');
  const [retry, setRetry] = useState(0);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('recent');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [action, setAction] = useState(null);
  const [actionError, setActionError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getResumesByEmail(user.email, { signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        setResumes(data);
        setStatus('ready');
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error');
      });
    return () => controller.abort();
  }, [user.email, retry]);

  async function handleCreate() {
    setCreating(true);
    setCreateError('');
    try {
      const { data } = await createResume({ title: 'Untitled resume', email: user.email });
      navigate('/resume-builder/' + data.id);
    } catch {
      setCreateError('We couldn’t create a resume. Please try again.');
    } finally {
      setCreating(false);
    }
  }

  function handleAction(type, resume) {
    setActionError('');
    setAction({ type, resume });
  }

  async function handleActionSubmit(event) {
    event.preventDefault();
    const { resume, type } = action;
    const title = type === 'rename' ? String(new FormData(event.currentTarget).get('title')).trim() : '';

    if (type === 'rename' && !title) {
      setActionError('Enter a name for this resume.');
      return;
    }

    setSubmitting(true);
    setActionError('');
    try {
      if (type === 'rename') {
        const { data } = await updateResume(resume._id, { title, updatedAt: new Date().toISOString() });
        setResumes((current) => current.map((item) => item._id === resume._id ? data.resume : item));
      } else {
        await deleteResume(resume._id);
        setResumes((current) => current.filter((item) => item._id !== resume._id));
      }
      setAction(null);
    } catch {
      setActionError(type === 'rename' ? 'We couldn’t rename this resume.' : 'We couldn’t delete this resume.');
    } finally {
      setSubmitting(false);
    }
  }

  const query = search.trim().toLowerCase();
  const visibleResumes = resumes
    .filter((resume) => (resume.title || 'Untitled resume').toLowerCase().includes(query))
    .sort(sort === 'name'
      ? (left, right) => (left.title || 'Untitled resume').localeCompare(right.title || 'Untitled resume')
      : (left, right) => (Date.parse(right.updatedAt) || 0) - (Date.parse(left.updatedAt) || 0));
  const count = resumes.length + (resumes.length === 1 ? ' saved resume' : ' saved resumes');
  const renaming = action?.type === 'rename';

  return (
    <LayoutItem className="dashboard">
      <aside className="app-sidebar">
        <Brand />
        <nav aria-label="Workspace">
          <Link className="side-link active" to="/dashboard" aria-current="page"><FileText /> My resumes</Link>
        </nav>
        <div className="workspace-footer">
          <Link className="side-link" to="/contact-us"><CircleHelp /> Help &amp; feedback</Link>
          <ProfileDropdown />
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="workspace-bar">
          <span>Workspace</span>
          <Brand className="mobile-home" />
          <Link className="icon-button mobile-help" to="/contact-us" aria-label="Help & feedback"><CircleHelp /></Link>
          <ProfileDropdown compact className="mobile-profile" />
        </header>
        <LayoutGroup><Motion.div layout="position" className="workspace-content">
          <div className="workspace-title">
            <div><h1>My resumes</h1>{status === 'ready' && <p aria-live="polite">{query ? visibleResumes.length + ' of ' + count : count}</p>}</div>
            <button type="button" className="button solid" onClick={handleCreate} disabled={creating}><Plus /> {creating ? 'Creating…' : 'New resume'}</button>
          </div>

          {createError && <p className="error-message dashboard-message" role="alert">{createError}</p>}
          {status === 'loading' && <p className="dashboard-message" role="status">Loading your resumes…</p>}
          {status === 'error' && (
            <div className="dashboard-message">
              <p className="error-message" role="alert">We couldn’t load your resumes.</p>
              <button type="button" className="button button-secondary" onClick={() => { setStatus('loading'); setRetry((count) => count + 1); }}>Try again</button>
            </div>
          )}

          {status === 'ready' && (
            <>
              <div className="library-controls">
                <label className="search">
                  <Search /><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search resumes" aria-label="Search resumes" />
                </label>
                <div className="sort-control">
                  <ArrowDownUp />
                  <StyledSelect label="Sort resumes" value={sort} onChange={setSort} options={[{ value: 'recent', label: 'Last edited' }, { value: 'name', label: 'Name A–Z' }]} />
                </div>
              </div>
              {query && !visibleResumes.length && <p className="dashboard-message" role="status">No resumes match your search.</p>}
              <Motion.div layout className="resume-grid">
                <AnimatePresence mode="popLayout">
                {visibleResumes.map((resume, index) => <ResumeCard key={resume._id} resume={resume} index={index} onAction={handleAction} />)}
                {!query && (
                  <LayoutItem as="button" key="new-resume" className="new-card" type="button" onClick={handleCreate} disabled={creating}>
                    <span className="new-icon"><Plus /></span><strong>Create a resume</strong><small>Start with a blank document</small>
                  </LayoutItem>
                )}
                </AnimatePresence>
              </Motion.div>
            </>
          )}
        </Motion.div></LayoutGroup>
      </main>

      <AnimatePresence>{action && (
        <AppDialog title={renaming ? 'Rename resume' : 'Delete resume?'} onClose={() => setAction(null)} busy={submitting}>
          <form className="dialog-form" onSubmit={handleActionSubmit}>
            {renaming ? (
              <FormField label="Resume name" name="title" defaultValue={action.resume.title} maxLength={120} required autoFocus />
            ) : (
              <p>“{action.resume.title || 'Untitled resume'}” will be permanently removed from your workspace.</p>
            )}
            {actionError && <p className="error-message" role="alert">{actionError}</p>}
            <div className="dialog-actions">
              <button className="button button-secondary" type="button" onClick={() => setAction(null)} disabled={submitting}>Cancel</button>
              <button className={'button ' + (renaming ? 'solid' : 'danger')} disabled={submitting} type="submit">
                {submitting ? 'Please wait…' : renaming ? 'Save name' : 'Delete resume'}
              </button>
            </div>
          </form>
        </AppDialog>
      )}</AnimatePresence>
    </LayoutItem>
  );
}
