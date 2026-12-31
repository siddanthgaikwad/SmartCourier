import React, { useCallback, useEffect, useState } from 'react';
import { MessageSquare, Send, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';

interface FeedbackItem {
  id: number | string;
  type: string;
  rating?: number | null;
  subject: string;
  message: string;
  trackingNumber?: string | null;
  status: string;
  createdAt?: string;
}

const typeOptions = [
  { value: 'FEEDBACK', label: 'Feedback' },
  { value: 'ISSUE', label: 'Report an Issue' },
];

const typeBadgeClass = (type: string) => {
  const t = (type || '').toUpperCase();
  if (t.includes('ISSUE') || t.includes('COMPLAINT')) return 'bg-red-50 text-red-600 border-red-100';
  return 'bg-blue-50 text-blue-600 border-blue-100';
};

const ContactSupport: React.FC = () => {
  const [type, setType] = useState('FEEDBACK');
  const [rating, setRating] = useState(0);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [submissions, setSubmissions] = useState<FeedbackItem[]>([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(true);

  const fetchSubmissions = useCallback(async () => {
    try {
      const response = await api.get('/feedback/my');
      const data = response.data?.data ?? response.data;
      setSubmissions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      toast.error('Could not load your previous submissions.');
    } finally {
      setLoadingSubmissions(false);
    }
  }, []);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      toast.error('Please add a subject and a message.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/feedback', {
        type,
        ...(rating > 0 ? { rating } : {}),
        subject: subject.trim(),
        message: message.trim(),
        ...(trackingNumber.trim() ? { trackingNumber: trackingNumber.trim() } : {}),
      });
      toast.success('Sent to the Admin team. Thank you!');
      setType('FEEDBACK');
      setRating(0);
      setSubject('');
      setMessage('');
      setTrackingNumber('');
      await fetchSubmissions();
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Failed to send. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full px-6 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-yellow-500 focus:bg-white outline-none transition-all font-bold text-[#071a2a]';
  const labelClass = 'block text-xs font-black text-gray-400 mb-2 uppercase tracking-widest';

  return (
    <div className="min-h-screen bg-white py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-yellow-500 font-bold mb-4 uppercase tracking-widest text-sm">
          <MessageSquare className="w-4 h-4" /> Delivery Agent
        </div>
        <h1 className="text-5xl font-black text-[#071a2a] mb-4">Contact Support</h1>
        <p className="text-gray-500 font-medium mb-10">
          Send feedback or report a problem — the Admin team sees it in their Reports and can mark it resolved.
        </p>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 bg-white rounded-[40px] border border-gray-100 shadow-sm p-8 mb-10"
        >
          <div>
            <label className={labelClass}>Type</label>
            <div className="flex flex-wrap gap-3">
              {typeOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setType(option.value)}
                  className={`px-5 py-2.5 rounded-2xl font-black text-sm transition-all border-2 ${
                    type === option.value
                      ? 'bg-yellow-500 border-yellow-500 text-[#071a2a] shadow-lg'
                      : 'bg-gray-50 border-transparent text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className={labelClass}>Rating (optional)</label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  aria-label={`Rate ${star} of 5`}
                  onClick={() => setRating(rating === star ? 0 : star)}
                  className="p-1 transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-8 h-8 ${
                      star <= rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-200 fill-gray-200'
                    }`}
                  />
                </button>
              ))}
              {rating > 0 && <span className="ml-2 text-sm font-black text-[#071a2a]">{rating} / 5</span>}
            </div>
          </div>

          <div>
            <label className={labelClass}>Subject</label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Short summary"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Message</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us what happened…"
              rows={5}
              className={`${inputClass} resize-none`}
            />
          </div>

          <div>
            <label className={labelClass}>Tracking Number (optional)</label>
            <input
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              placeholder="e.g. SC123456"
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-yellow-500 hover:bg-yellow-400 text-[#071a2a] font-black py-4 rounded-2xl shadow-xl transition-all disabled:opacity-50 flex items-center justify-center gap-3"
          >
            <Send className="w-5 h-5" /> {submitting ? 'Sending…' : 'Send to Admin Team'}
          </button>
        </form>

        <h2 className="text-2xl font-black text-[#071a2a] mb-4">My Submissions</h2>
        {loadingSubmissions ? (
          <p className="text-gray-500 font-medium py-6">Loading your submissions…</p>
        ) : submissions.length === 0 ? (
          <p className="text-gray-500 font-medium py-6">Nothing sent yet. Your feedback and issues will appear here.</p>
        ) : (
          <div className="space-y-4 pb-4">
            {submissions.map((item) => {
              const resolved = (item.status || '').toUpperCase() === 'RESOLVED';
              return (
                <article key={item.id} className="border border-gray-100 rounded-[28px] p-6 bg-white shadow-sm">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span
                      className={`px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest ${typeBadgeClass(item.type)}`}
                    >
                      {(item.type || 'FEEDBACK').replace(/_/g, ' ')}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest ${
                        resolved
                          ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                          : 'bg-gray-50 text-gray-500 border-gray-100'
                      }`}
                    >
                      {item.status || 'OPEN'}
                    </span>
                    {item.rating ? (
                      <span className="flex items-center gap-0.5 ml-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-4 h-4 ${
                              star <= Math.round(item.rating as number)
                                ? 'text-yellow-500 fill-yellow-500'
                                : 'text-gray-200 fill-gray-200'
                            }`}
                          />
                        ))}
                      </span>
                    ) : null}
                  </div>
                  <h3 className="text-lg font-black text-[#071a2a]">{item.subject}</h3>
                  <p className="text-sm font-medium text-gray-600 mt-1 whitespace-pre-wrap">{item.message}</p>
                  <p className="text-xs font-bold text-gray-400 mt-3">
                    {item.trackingNumber ? `#${item.trackingNumber}` : 'General'}
                    {item.createdAt && ` · ${new Date(item.createdAt).toLocaleString('en-IN')}`}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ContactSupport;
