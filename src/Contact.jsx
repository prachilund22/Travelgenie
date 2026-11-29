import React from 'react';
import { Link } from 'react-router-dom';
import emailjs from '@emailjs/browser';

const EMAILJS_SERVICE_ID = 'service_ubmaeka';
const EMAILJS_TEMPLATE_ID = 'template_vjqk1la';
const EMAILJS_PUBLIC_KEY = 'j34AplAbPD0QW6Ju-';

export default function Contact() {
  const [formData, setFormData] = React.useState({ name: '', email: '', message: '' });
  const [isSending, setIsSending] = React.useState(false);
  const [status, setStatus] = React.useState({ type: '', text: '' });

  React.useEffect(() => {
    if (status.type !== 'success') return undefined;
    const timeoutId = window.setTimeout(() => setStatus({ type: '', text: '' }), 5000);
    return () => window.clearTimeout(timeoutId);
  }, [status.type]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSending(true);
    setStatus({ type: '', text: '' });

    try {
      await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, formData, EMAILJS_PUBLIC_KEY);
      setFormData({ name: '', email: '', message: '' });
      setStatus({ type: 'success', text: 'Your message has been sent. We’ll get back to you soon.' });
    } catch (error) {
      console.error('EmailJS contact form failed:', error);
      setStatus({
        type: 'error',
        text: 'We couldn’t send your message. Please try again or email support@travelgenie.com.',
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 sm:px-8">
        <Link to="/" className="text-sm font-semibold text-sky-700 transition hover:text-sky-800">← Back to Home</Link>
      </div>

      <main className="mx-auto max-w-7xl px-6 py-12 sm:px-8 lg:py-16">
        <section className="mx-auto max-w-4xl space-y-8">
          <div className="rounded-[28px] border border-slate-200 bg-white p-8 shadow-soft">
            <div className="text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-600">Contact</p>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">Get in touch — we'd love to help</h1>
              <p className="mt-3 text-sm leading-7 text-slate-600">Questions about bookings, partnerships, or support? Send us a message and we'll respond within 24 hours.</p>
            </div>

            <div className="mt-8 grid gap-8 sm:grid-cols-2">
              <form className="space-y-4" onSubmit={handleSubmit}>
                <label className="grid gap-1">
                  <span className="text-sm font-bold text-slate-700">Full name</span>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={(event) => setFormData({ ...formData, name: event.target.value })}
                    required
                    placeholder="Your name"
                    className="mt-1 w-full rounded-md border border-slate-200 px-4 py-3 outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-50"
                  />
                </label>
                <label className="grid gap-1">
                  <span className="text-sm font-bold text-slate-700">Email</span>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={(event) => setFormData({ ...formData, email: event.target.value })}
                    required
                    placeholder="Your email"
                    className="mt-1 w-full rounded-md border border-slate-200 px-4 py-3 outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-50"
                  />
                </label>
                <label className="grid gap-1">
                  <span className="text-sm font-bold text-slate-700">Message</span>
                  <textarea
                    rows="5"
                    name="message"
                    value={formData.message}
                    onChange={(event) => setFormData({ ...formData, message: event.target.value })}
                    required
                    placeholder="How can we help?"
                    className="mt-1 w-full rounded-md border border-slate-200 px-4 py-3 outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-50"
                  />
                </label>
                <div className="flex items-center gap-3 whitespace-nowrap">
                  <button
                    type="submit"
                    disabled={isSending}
                    className="rounded-full bg-sky-600 px-6 py-3 text-sm font-semibold text-white hover:bg-sky-500 disabled:cursor-wait disabled:opacity-60"
                  >
                    {isSending ? 'Sending…' : 'Send message'}
                  </button>
                  <span className="text-sm text-slate-500">or email us at <a href="mailto:support@travelgenie.com" className="text-sky-600">support@travelgenie.com</a></span>
                </div>
                {status.text && (
                  <p
                    role={status.type === 'error' ? 'alert' : 'status'}
                    className={`text-sm ${status.type === 'error' ? 'text-red-600' : 'text-emerald-700'}`}
                  >
                    {status.text}
                  </p>
                )}
              </form>

              <div className="space-y-6">
                <div className="rounded-[18px] border border-slate-100 bg-slate-50 p-4">
                  <h3 className="text-sm font-semibold text-slate-900">Customer support</h3>
                  <p className="mt-1 text-sm text-slate-600">We're available 9am–6pm Monday–Friday.</p>
                  <p className="mt-3 text-sm text-slate-700">Phone: <a href="tel:+911254639873" className="text-sky-600">+91 1254639873</a></p>
                </div>

                <div className="rounded-[18px] border border-slate-100 bg-slate-50 p-4">
                  <h3 className="text-sm font-semibold text-slate-900">Partnerships</h3>
                  <p className="mt-1 text-sm text-slate-600">Looking to partner with Travelgenie? Reach out and we'll connect you with our growth team.</p>
                  <p className="mt-3 text-sm text-slate-700">Email: <a href="mailto:partners@travelgenie.com" className="text-sky-600">partners@travelgenie.com</a></p>
                </div>

                <div className="rounded-[18px] border border-slate-100 bg-slate-50 p-4">
                  <h3 className="text-sm font-semibold text-slate-900">Headquarters</h3>
                  <p className="mt-1 text-sm text-slate-600">Travel Genie Pvt. Ltd.<br/>123 Travel Street, Andheri East<br/>Mumbai, Maharashtra-400069, India</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
