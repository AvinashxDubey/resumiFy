import { Link } from 'react-router-dom';
import LayoutItem from '../components/animation/LayoutItem';

export default function About() {
  return (
    <LayoutItem as="main" className="content-page">
      <h1>About resumiFy</h1>
      <p>Put your education, internships, projects, and skills into a professional resume. Preview your edits, choose a layout, save different versions, and export a PDF or editable Word file for each application.</p>
      <Link className="button solid" to="/demo">Try the demo</Link>
    </LayoutItem>
  );
}
