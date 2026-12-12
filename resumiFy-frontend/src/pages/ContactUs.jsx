import { useState } from 'react';
import FormField from '../components/FormField';
import { submitContactMessage } from '../api/api';

export default function ContactUs({ user }) {
  const [status, setStatus] = useState('idle');

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus('submitting');
    try {
      await submitContactMessage(Object.fromEntries(new FormData(form)));
      form.reset();
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }

  return (
    <main className="content-page">
      <h1>Help &amp; feedback</h1>
      <p>Send us a question or tell us about your experience using resumiFy.</p>
      <form className="surface-form" onSubmit={handleSubmit}>
        <FormField label="Full name" name="name" defaultValue={user.name} autoComplete="name" required />
        <FormField label="Email address" name="email" defaultValue={user.email} type="email" autoComplete="email" required />
        <FormField label="Message" name="message" rows={5} multiline required />
        {status === 'success' && <p className="success-message" role="status">Your message was sent.</p>}
        {status === 'error' && <p className="error-message" role="alert">We couldn’t send your message. Please try again.</p>}
        <button className="button solid" type="submit" disabled={status === 'submitting'}>{status === 'submitting' ? 'Sending…' : 'Send message'}</button>
      </form>
    </main>
  );
}