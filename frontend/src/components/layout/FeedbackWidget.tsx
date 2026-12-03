import { useState } from 'react';
import { CheckCircle2, MessageSquare, Send, X } from 'lucide-react';
import axios from 'axios';
import api from '../../lib/api';
import { useAuthStore } from '../../store/authStore';

const feedbackCategories = ['Suggestion', 'Bug report', 'Other'] as const;

export const FeedbackWidget: React.FC = () => {
  const { user } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);
  const [category, setCategory] = useState<(typeof feedbackCategories)[number]>('Suggestion');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const availableRoles = [
    'client_owner',
    'client_member',
    'security_engineer',
    'developer',
    'malware_analyst',
  ];

  if (!user || !availableRoles.includes(user.role)) {
    return null;
  }

  const submitFeedback = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedMessage = message.trim();
    if (!trimmedMessage) {
      setError('Please enter your feedback.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      await api.post('/feedback', {
        category,
        message: trimmedMessage,
        page: `${window.location.pathname}${window.location.search}`,
      });
      setSubmitted(true);
      setMessage('');
    } catch (submitError: unknown) {
      const responseMessage = axios.isAxiosError<{
        error?: { message?: string };
        message?: string;
      }>(submitError)
        ? submitError.response?.data?.error?.message ||
          submitError.response?.data?.message
        : undefined;
      setError(responseMessage || 'Unable to send feedback. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const closePanel = () => {
    setIsOpen(false);
    setError('');
    setSubmitted(false);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {isOpen && (
        <section
          aria-labelledby="feedback-title"
          className="mb-3 w-[calc(100vw-2.5rem)] max-w-sm rounded-2xl border border-white/10 bg-slate-950/95 p-5 shadow-2xl shadow-black/50 backdrop-blur-xl"
        >
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 id="feedback-title" className="text-base font-semibold text-white">
                Share feedback
              </h2>
              <p className="mt-1 text-xs text-text-muted">
                Your feedback helps us improve Sentrix.
              </p>
            </div>
            <button
              type="button"
              onClick={closePanel}
              aria-label="Close feedback"
              className="rounded-lg p-1 text-text-muted transition-colors hover:bg-white/10 hover:text-white"
            >
              <X size={18} />
            </button>
          </div>

          {submitted ? (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-300">
              <CheckCircle2 size={18} />
              Thank you. Your feedback has been saved.
            </div>
          ) : (
            <form onSubmit={submitFeedback} className="space-y-3">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-300">Type</span>
                <select
                  value={category}
                  onChange={(event) =>
                    setCategory(event.target.value as (typeof feedbackCategories)[number])
                  }
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none focus:border-brand-cyan"
                >
                  {feedbackCategories.map((feedbackCategory) => (
                    <option key={feedbackCategory} value={feedbackCategory}>
                      {feedbackCategory}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-300">Message</span>
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  rows={4}
                  maxLength={2000}
                  required
                  placeholder="Tell us what you think..."
                  className="w-full resize-none rounded-xl border border-white/10 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-brand-cyan"
                />
                <span className="block text-right text-[11px] text-text-muted">
                  {message.length}/2000
                </span>
              </label>
              {error && (
                <p role="alert" className="text-xs text-red-400">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={isSubmitting || !message.trim()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-brand px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={15} />
                {isSubmitting ? 'Sending...' : 'Send feedback'}
              </button>
            </form>
          )}
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close feedback form' : 'Give feedback'}
        className="ml-auto flex items-center gap-2 rounded-full border border-brand-cyan/30 bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-black/30 transition-all hover:border-brand-cyan/60 hover:bg-slate-800"
      >
        {isOpen ? <X size={18} /> : <MessageSquare size={18} className="text-brand-cyan" />}
        <span>{isOpen ? 'Close' : 'Feedback'}</span>
      </button>
    </div>
  );
};
