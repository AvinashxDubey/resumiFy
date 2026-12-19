import { useState } from 'react';
import { useFormik } from 'formik';
import { LayoutGroup, motion as Motion } from 'motion/react';
import LayoutItem from '../../components/animation/LayoutItem';
import AnimatedCollapse from '../../components/animation/AnimatedCollapse';
import { useDispatch } from 'react-redux';
import { ArrowRight } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import FormField from '../../components/FormField';
import PasswordField from '../../components/PasswordField';
import { loginSchema, signupSchema } from '../../validation/forms';
import { loginUser, signupUser } from '../../api/api';
import { signIn } from '../../state/store';

export default function AuthPage({ signup = false }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [error, setError] = useState('');
  const submitText = signup ? 'Create account' : 'Sign in';
  const nextPath = state?.from || '/dashboard';

  const formik = useFormik({
    initialValues: { name: '', email: state?.registeredEmail || '', password: '', confirmPassword: '' },
    validationSchema: signup ? signupSchema : loginSchema,
    onSubmit: handleSubmit,
  });
  const field = (name) => ({ ...formik.getFieldProps(name), error: formik.touched[name] && formik.errors[name] });

  async function handleSubmit(fields, helpers) {
    const credentials = { email: fields.email.trim(), password: fields.password };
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
      if (requestError.response?.data?.errors) helpers.setErrors(requestError.response.data.errors);
      setError(requestError.response?.data?.message || 'We couldn’t connect. Please try again.');
    } finally {
      helpers.setSubmitting(false);
    }
  }

  return (
    <LayoutItem as="main" className="content-page auth-page">
      <h1>{signup ? 'Create your account' : 'Welcome back'}</h1>
      <p>{signup ? 'Save and edit your resumes in one place.' : 'Sign in to pick up where you left off.'}</p>
      <LayoutGroup><Motion.form layout="position" className="surface-form" onSubmit={formik.handleSubmit} noValidate>
        {!signup && state?.registeredEmail && <p className="success-message" role="status">Account created. Sign in to get started.</p>}
        {signup && <FormField label="Full name" {...field('name')} autoComplete="name" required maxLength={100} />}
        <FormField label="Email address" {...field('email')} type="email" autoComplete="email" required maxLength={254} />
        <PasswordField label="Password" {...field('password')} strength={signup} autoComplete={signup ? 'new-password' : 'current-password'} required />
        {signup && <PasswordField label="Confirm password" {...field('confirmPassword')} autoComplete="new-password" required />}
        <AnimatedCollapse show={Boolean(error)}><p className="error-message" role="alert">{error}</p></AnimatedCollapse>
        <Motion.button layout="position" type="submit" className="button solid" disabled={formik.isSubmitting}>{formik.isSubmitting ? 'Please wait…' : submitText} <ArrowRight /></Motion.button>
      </Motion.form></LayoutGroup>
      <p className="auth-switch">
        {signup ? 'Already have an account? ' : 'New to resumiFy? '}
        <Link to={signup ? '/login' : '/signup'} state={state}>{signup ? 'Sign in' : 'Create an account'}</Link>
      </p>
    </LayoutItem>
  );
}
