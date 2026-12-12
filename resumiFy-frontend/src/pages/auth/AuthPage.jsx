import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { ArrowRight } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import FormField from '../../components/FormField';
import { loginUser, signupUser } from '../../api/api';
import { signIn } from '../../state/store';

export default function AuthPage({ signup = false }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submitText = signup ? 'Create account' : 'Sign in';
  const nextPath = state?.from || '/dashboard';

  async function handleSubmit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const credentials = { email: fields.email.trim(), password: fields.password };
    setSubmitting(true);
    setError('');

    try {
      if (signup) {
        await signupUser({ ...credentials, name: fields.name.trim() });
        navigate('/login', { replace: true, state: { from: nextPath, registeredEmail: credentials.email } });
        return;
      }
      const { data } = await loginUser(credentials);
      dispatch(signIn(data));
      navigate(nextPath, { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'We couldn’t connect. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="content-page auth-page">
      <h1>{signup ? 'Create your account' : 'Welcome back'}</h1>
      <p>{signup ? 'Save and edit your resumes in one place.' : 'Sign in to pick up where you left off.'}</p>
      <form className="surface-form" onSubmit={handleSubmit}>
        {!signup && state?.registeredEmail && <p className="success-message" role="status">Account created. Sign in to get started.</p>}
        {signup && <FormField label="Full name" name="name" autoComplete="name" required />}
        <FormField label="Email address" name="email" type="email" autoComplete="email" defaultValue={state?.registeredEmail} required />
        <FormField label="Password" name="password" type="password" autoComplete={signup ? 'new-password' : 'current-password'} required />
        {error && <p className="error-message" role="alert">{error}</p>}
        <button type="submit" className="button solid" disabled={submitting}>{submitting ? 'Please wait…' : submitText} <ArrowRight /></button>
      </form>
      <p className="auth-switch">
        {signup ? 'Already have an account? ' : 'New to resumiFy? '}
        <Link to={signup ? '/login' : '/signup'} state={state}>{signup ? 'Sign in' : 'Create an account'}</Link>
      </p>
    </main>
  );
}
