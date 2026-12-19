import { ArrowRight, Check, Download, Eye, FileText, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LayoutGroup } from 'motion/react';
import Disclosure from '../components/Disclosure';
import ResumeExamples from '../components/ResumeExamples';
import ResumePreview from '../components/resume-builder/ResumePreview';
import { sampleResume } from '../components/resume-builder/resumeData';
import useLandingMotion from './useLandingMotion';
import './Home.css';

const questions = [
  {
    question: 'Do I need an account to try it?',
    answer: 'Create an account or sign in to open the builder and examples. Demo saves stay in your current browser tab, and workspace resumes are saved to your account.',
  },
  {
    question: 'Can I keep multiple resumes?',
    answer: 'Yes. Create and name separate resumes in My resumes. You can find a version by searching for its name or sorting by the last edit.',
  },
  {
    question: 'How do I download my resume?',
    answer: 'Open Download in the editor and choose PDF or Word (.docx). Both use your selected layout and include the edits in your current preview.',
  },
  {
    question: 'What shows up in the preview?',
    answer: 'The preview updates as you edit and skips empty sections. You can zoom in to review details before you export.',
  },
  {
    question: 'Can I edit on my phone?',
    answer: 'Yes. Use the Edit resume and Preview tabs to switch between your fields and the document. Save and Download stay at the bottom of the screen.',
  },
];

export default function Home({ user }) {
  const landing = useLandingMotion();
  const startPath = user ? '/dashboard' : '/signup';
  const startLabel = user ? 'Open my resumes' : 'Build my resume';

  return (
    <main className="marketing-wrap landing" ref={landing}>
      <section className="hero">
        <div className="hero-copy">
          <h1>A better resume.<br /><em>A better first<br className="hero-break" /> impression.</em></h1>
          <p>Build a professional resume, preview your changes as you type, and download a PDF or Word file when you’re ready to apply.</p>
          <div className="hero-actions">
            <Link className="button solid" to={startPath}>{startLabel} <ArrowRight /></Link>
            <Link className="button button-secondary" to="/demo">Try the demo</Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-sheet"><ResumePreview resume={sampleResume} decorative /></div>
          <div className="hero-preview">
            <span className="art-icon"><Eye /></span>
            <span><strong>Live preview</strong><small>Updates as you type</small></span>
            <span className="status-dot" />
          </div>
        </div>
      </section>
      <ResumeExamples />

      <section className="how-it-works" id="how" aria-labelledby="how-title">
        <header className="landing-section-heading how-heading" data-scroll-reveal>
          <h2 id="how-title">How it works</h2>
          <Link className="button button-secondary" to={startPath}>Start building <ArrowRight /></Link>
        </header>
        <ol className="how-steps">
          <li className="how-step" data-scroll-reveal>
            <div className="how-visual how-details" aria-hidden="true">
              <div className="how-form-preview">
                <div className="how-form-heading"><span>Contact information</span><Check /></div>
                <span className="how-field-label">Full name</span>
                <span className="how-field-value">{sampleResume.contactInfo.name}</span>
                <span className="how-field-label">Email address</span>
                <span className="how-field-value">{sampleResume.contactInfo.email}</span>
              </div>
            </div>
            <div className="how-step-copy">
              <span className="how-step-label">Step 1</span>
              <h3>Add your experience</h3>
              <p>Create an account, then add your contact details, education, projects, and skills.</p>
            </div>
          </li>
          <li className="how-step" data-scroll-reveal>
            <div className="how-visual how-format" aria-hidden="true">
              <div className="how-layout-options"><span>Classic</span><span className="selected">Modern <Check /></span><span>Compact</span></div>
              <div className="how-paper"><ResumePreview resume={{ ...sampleResume, layout: 'modern' }} decorative /></div>
            </div>
            <div className="how-step-copy">
              <span className="how-step-label">Step 2</span>
              <h3>Find your format</h3>
              <p>Choose Classic, Modern, or Compact and review your edits in the live preview.</p>
            </div>
          </li>
          <li className="how-step" data-scroll-reveal>
            <div className="how-visual how-export" aria-hidden="true">
              <div className="how-file"><span className="how-file-icon pdf-file"><FileText /></span><span><strong>Resume.pdf</strong><small>Ready to apply</small></span><Download /></div>
              <div className="how-file"><span className="how-file-icon word-file"><FileText /></span><span><strong>Resume.docx</strong><small>Editable in Word</small></span><Download /></div>
            </div>
            <div className="how-step-copy">
              <span className="how-step-label">Step 3</span>
              <h3>Make it ready to send</h3>
              <p>Save a version for each application and download a PDF or an editable Word document.</p>
            </div>
          </li>
        </ol>
      </section>

      <section className="landing-faq" id="faqs" aria-labelledby="faq-title">
        <div className="landing-section-heading" data-scroll-reveal>
          <h2 id="faq-title">Frequently asked questions</h2>
          <p>What to expect when you build, save, and send your resume.</p>
        </div>
        <div className="faq-list" data-scroll-reveal>
          <LayoutGroup>
          {questions.map(({ question, answer }) => (
            <Disclosure inline className="faq-item" key={question} label={question} trigger={<>{question}<Plus aria-hidden="true" /></>}>
              <p>{answer}</p>
            </Disclosure>
          ))}
          </LayoutGroup>
        </div>
      </section>

      <section className="landing-cta" aria-labelledby="landing-cta-title" data-scroll-reveal>
        <div>
          <h2 id="landing-cta-title">Ready to build yours?</h2>
          <p>Start with a blank resume or explore the editor with sample details.</p>
        </div>
        <div className="landing-cta-actions">
          <Link className="button cta-primary" to={startPath}>{startLabel} <ArrowRight /></Link>
          <Link className="button cta-secondary" to="/demo">Try the demo</Link>
        </div>
      </section>
    </main>
  );
}
