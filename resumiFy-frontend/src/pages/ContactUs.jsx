import { useState } from 'react';
import { useFormik } from 'formik';
import { LayoutGroup, motion as Motion } from 'motion/react';
import LayoutItem from '../components/animation/LayoutItem';
import AnimatedCollapse from '../components/animation/AnimatedCollapse';
import FormField from '../components/FormField';
import { submitContactMessage } from '../api/api';
import { contactSchema } from '../validation/forms';

export default function ContactUs({ user }) {
  const [status, setStatus] = useState('idle');

  const form = useFormik({
    initialValues: { name: user.name || '', email: user.email || '', message: '' },
    validationSchema: contactSchema,
    onSubmit: handleSubmit,
  });
  const field = (name) => ({ ...form.getFieldProps(name), error: form.touched[name] && form.errors[name] });

  async function handleSubmit(values, helpers) {
    setStatus('submitting');
    try {
      await submitContactMessage({ name: values.name.trim(), email: values.email.trim(), message: values.message.trim() });
      helpers.resetForm({ values: { ...values, message: '' } });
      setStatus('success');
    } catch (error) {
      if (error.response?.data?.errors) helpers.setErrors(error.response.data.errors);
      setStatus('error');
    }
  }

  return (
    <LayoutItem as="main" className="content-page">
      <h1>Help &amp; feedback</h1>
      <p>Send us a question or tell us about your experience using resumiFy.</p>
      <LayoutGroup><Motion.form layout="position" className="surface-form" onSubmit={form.handleSubmit} noValidate>
        <FormField label="Full name" {...field('name')} autoComplete="name" maxLength={100} required />
        <FormField label="Email address" {...field('email')} type="email" autoComplete="email" maxLength={254} required />
        <FormField label="Message" {...field('message')} rows={5} multiline maxLength={5000} required />
        <AnimatedCollapse show={status === 'success'}><p className="success-message" role="status">Your message was sent.</p></AnimatedCollapse>
        <AnimatedCollapse show={status === 'error'}><p className="error-message" role="alert">We couldn’t send your message. Please try again.</p></AnimatedCollapse>
        <Motion.button layout="position" className="button solid" type="submit" disabled={status === 'submitting'}>{status === 'submitting' ? 'Sending…' : 'Send message'}</Motion.button>
      </Motion.form></LayoutGroup>
    </LayoutItem>
  );
}
