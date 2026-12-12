import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import About from './pages/About';
import ContactUs from './pages/ContactUs';
import ResumeBuilder from './pages/ResumeBuilder';
import AuthPage from './pages/auth/AuthPage';
import Dashboard from './pages/Dashboard';
import { SESSION_EXPIRED } from './api/api';
import { selectTheme, selectUser, signOut, syncSession } from './state/store';

function RequireAuth({ user }) {
  const location = useLocation();
  const destination = location.pathname + location.search + location.hash;
  return user ? <Outlet /> : <Navigate to="/signup" replace state={{ from: destination }} />;
}

function MarketingLayout({ user }) {
  return (
    <div className="marketing-layout">
      <Navbar user={user} />
      <Outlet />
      <Footer />
    </div>
  );
}

export default function App() {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const theme = useSelector(selectTheme);
  const { hash, key, state } = useLocation();
  const afterAuth = state?.from || '/dashboard';

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const anchor = hash && document.getElementById(hash.slice(1));
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (anchor) anchor.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    else window.scrollTo(0, 0);
  }, [hash, key]);

  useEffect(() => {
    const expireSession = () => dispatch(signOut());
    const syncAcrossTabs = (event) => {
      if (event.storageArea === localStorage && [null, 'token', 'currentUser'].includes(event.key)) {
        dispatch(syncSession());
      }
    };
    window.addEventListener(SESSION_EXPIRED, expireSession);
    window.addEventListener('storage', syncAcrossTabs);
    return () => {
      window.removeEventListener(SESSION_EXPIRED, expireSession);
      window.removeEventListener('storage', syncAcrossTabs);
    };
  }, [dispatch]);

  return (
    <Routes>
      <Route element={<MarketingLayout user={user} />}>
        <Route index element={<Home user={user} />} />
        <Route path="home" element={<Navigate to="/" replace />} />
        <Route path="about" element={<About />} />
        <Route path="login" element={user ? <Navigate to={afterAuth} replace /> : <AuthPage key="login" />} />
        <Route path="signup" element={user ? <Navigate to={afterAuth} replace /> : <AuthPage key="signup" signup />} />
        <Route element={<RequireAuth user={user} />}>
          <Route path="contact-us" element={<ContactUs user={user} />} />
        </Route>
        <Route path="*" element={<main className="content-page"><h1>Page not found</h1><Link to="/" className="button solid">Go home</Link></main>} />
      </Route>
      <Route element={<RequireAuth user={user} />}>
        <Route path="demo" element={<ResumeBuilder key={user?.email} />} />
        <Route path="dashboard" element={<Dashboard key={user?.email} user={user} />} />
        <Route path="resume-builder" element={<Navigate to="/dashboard" replace />} />
        <Route path="resume-builder/:id" element={<ResumeBuilder key={user?.email} />} />
      </Route>
    </Routes>
  );
}
