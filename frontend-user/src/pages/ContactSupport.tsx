import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  MessageSquare, AlertTriangle, Star, Send, LogIn, Inbox, PackageSearch, Loader2,
} from 'lucide-react';
import { feedbackService } from '../services/api';
import type { FeedbackSubmission, FeedbackType } from '../services/api';
import { formatDateTime } from '../utils/dateFormat';

const inputCls =
  'w-full bg-gray-50 border border-gray-200 rounded-2xl px-5 py-3.5 font-medium text-[#071a2a] placeholder-gray-400 outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/30 transition-all';
const labelCls = 'block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-[0.2em]';

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const resolved = status?.toUpperCase() === 'RESOLVED';
  return (
    <span
      className={`text-[10px] font-black px-3 py-1 rounded-full border uppercase tracking-widest ${
        resolved
          ? 'bg-green-100 text-green-800 border-green-200'
          : 'bg-yellow-100 text-yellow-800 border-yellow-200'
      }`}
    >
      {resolved ? 'Resolved' : 'Open'}
    </span>
  );
};

const ContactSupport: React.FC = () => {
  const [searchParams] = useSearchParams();
  const isLoggedIn = !!localStorage.getItem('user_token');

  const [type, setType] = useState<FeedbackType>(
    searchParams.get('type')?.toUpperCase() === 'ISSUE' ? 'ISSUE' : 'FEEDBACK'
  );
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [subject, setSubject] = useState('');
  const [trackingNumber, setTrackingNumber] = useState(searchParams.get('trackingNumber') ?? '');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [submissions, setSubmissions] = useState<FeedbackSubmission[]>([]);
  const [loadingList, setLoadingList] = useState(isLoggedIn);
  const [listError, setListError] = useState(false);

  const loadSubmissions = useCallback(async () => {
    setLoadingList(true);
    setListError(false);
    try {
      const data = await feedbackService.getMine();
      setSubmissions(
        [...data].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
      );
    } catch {
      setListError(true);
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn) loadSubmissions();
  }, [isLoggedIn, loadSubmissions]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) {
      toast.error('Please add a subject.');
      return;
    }
    if (!message.trim()) {
      toast.error('Please write a message.');
      return;
    }
    setSubmitting(true);
    try {
      await feedbackService.submit({
        type,
        ...(type === 'FEEDBACK' && rating > 0 ? { rating } : {}),
        subject: subject.trim(),
        message: message.trim(),
        ...(trackingNumber.trim() ? { trackingNumber: trackingNumber.trim() } : {}),
      });
      toast.success(
        type === 'ISSUE'
          ? 'Thank you — your issue has been reported. Our team will look into it.'
          : 'Thank you for your feedback!'
      );
      setSubject('');
      setMessage('');
      setTrackingNumber('');
      setRating(0);
      loadSubmissions();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ||
          'We could not send your message. Please try again in a moment.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-screen py-12 lg:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-yellow-500 rounded-3xl flex items-center justify-center text-[#071a2a] mx-auto mb-6 shadow-lg">
            <MessageSquare className="w-8 h-8" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-[#071a2a] tracking-tighter mb-4">
            Contact Support
          </h1>
          <p className="text-gray-500 font-medium max-w-2xl mx-auto leading-relaxed">
            Share your feedback or report an issue with a shipment. Including your tracking
            number, where relevant, helps us assist you faster. You can also browse the{' '}
            <Link
              to="/help"
              className="font-bold text-[#071a2a] underline decoration-yellow-500 decoration-2 underline-offset-2 hover:text-yellow-600"
            >
              Help Center
            </Link>{' '}
            for quick answers.
          </p>
        </div>

        {!isLoggedIn ? (
          <div className="bg-gray-50 border border-gray-100 rounded-[32px] p-10 md:p-14 text-center">
            <div className="w-16 h-16 bg-[#071a2a] rounded-3xl flex items-center justify-center text-yellow-500 mx-auto mb-6">
              <LogIn className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black text-[#071a2a] mb-3">Please log in to contact support</h2>
            <p className="text-gray-500 font-medium max-w-md mx-auto mb-8 leading-relaxed">
              Logging in lets us link your message to your account and shipments, and lets you
              follow the status of your submissions here.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/login"
                className="bg-yellow-500 text-[#071a2a] font-black px-8 py-4 rounded-2xl hover:bg-yellow-400 transition-all inline-flex items-center gap-2"
              >
                <LogIn className="w-5 h-5" /> Log in
              </Link>
              <Link
                to="/signup"
                className="bg-white border border-gray-200 text-[#071a2a] font-black px-8 py-4 rounded-2xl hover:border-yellow-500 transition-all"
              >
                Create an account
              </Link>
            </div>
          </div>
        ) : (
          <>
            <form
              onSubmit={handleSubmit}
              className="bg-gray-50 border border-gray-100 rounded-[32px] p-6 md:p-10"
            >
              {/* Type toggle */}
              <span className={labelCls}>What would you like to send?</span>
              <div className="grid grid-cols-2 gap-3 mb-8" role="group" aria-label="Submission type">
                <button
                  type="button"
                  onClick={() => setType('FEEDBACK')}
                  aria-pressed={type === 'FEEDBACK'}
                  className={`flex items-center justify-center gap-2 px-4 py-4 rounded-2xl font-black border-2 transition-all ${
                    type === 'FEEDBACK'
                      ? 'bg-[#071a2a] text-yellow-500 border-[#071a2a]'
                      : 'bg-white text-gray-500 border-gray-200 hover:border-yellow-500'
                  }`}
                >
                  <Star className="w-5 h-5" /> Feedback
                </button>
                <button
                  type="button"
                  onClick={() => setType('ISSUE')}
                  aria-pressed={type === 'ISSUE'}
                  className={`flex items-center justify-center gap-2 px-4 py-4 rounded-2xl font-black border-2 transition-all ${
                    type === 'ISSUE'
                      ? 'bg-[#071a2a] text-yellow-500 border-[#071a2a]'
                      : 'bg-white text-gray-500 border-gray-200 hover:border-yellow-500'
                  }`}
                >
                  <AlertTriangle className="w-5 h-5" /> Report an issue
                </button>
              </div>

              {type === 'FEEDBACK' && (
                <div className="mb-8">
                  <span className={labelCls}>How would you rate your experience?</span>
                  <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={rating === value}
                        aria-label={`${value} star${value > 1 ? 's' : ''}`}
                        onClick={() => setRating(value)}
                        onMouseEnter={() => setHoverRating(value)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-1 transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-9 h-9 ${
                            value <= (hoverRating || rating)
                              ? 'text-yellow-500 fill-yellow-500'
                              : 'text-gray-300'
                          }`}
                        />
                      </button>
                    ))}
                    {rating > 0 && (
                      <span className="ml-3 font-black text-[#071a2a]">{rating} / 5</span>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label htmlFor="support-subject" className={labelCls}>Subject</label>
                  <input
                    id="support-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={type === 'ISSUE' ? 'e.g. Package delayed' : 'e.g. Great delivery experience'}
                    className={inputCls}
                    maxLength={150}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="support-tracking" className={labelCls}>
                    Tracking number <span className="normal-case tracking-normal font-bold">(optional)</span>
                  </label>
                  <input
                    id="support-tracking"
                    type="text"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder="e.g. SC123456789"
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="mb-8">
                <label htmlFor="support-message" className={labelCls}>
                  {type === 'ISSUE' ? 'Describe the issue' : 'Your feedback'}
                </label>
                <textarea
                  id="support-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    type === 'ISSUE'
                      ? 'Tell us what happened, and anything that will help us resolve it for you.'
                      : 'Tell us what went well, or what we could do better.'
                  }
                  rows={5}
                  className={`${inputCls} resize-y`}
                  maxLength={2000}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-yellow-500 text-[#071a2a] font-black py-4 rounded-2xl hover:bg-yellow-400 transition-all shadow-lg disabled:opacity-50 flex items-center justify-center gap-2 text-lg"
              >
                <Send className="w-5 h-5" />
                {submitting ? 'Sending…' : type === 'ISSUE' ? 'Report issue' : 'Send feedback'}
              </button>
            </form>

            {/* My submissions */}
            <section className="mt-14">
              <h2 className="text-2xl font-black text-[#071a2a] flex items-center gap-3 mb-6">
                <span className="w-11 h-11 bg-yellow-500 rounded-2xl flex items-center justify-center text-[#071a2a]">
                  <Inbox className="w-5 h-5" />
                </span>
                My submissions
              </h2>

              {loadingList ? (
                <div className="py-10 flex items-center justify-center gap-3 text-gray-500 font-bold">
                  <Loader2 className="w-6 h-6 animate-spin text-yellow-500" />
                  Loading your submissions…
                </div>
              ) : listError ? (
                <div className="bg-gray-50 border border-gray-100 rounded-[32px] p-10 text-center">
                  <p className="text-gray-500 font-medium mb-6">
                    We could not load your previous submissions right now.
                  </p>
                  <button
                    onClick={loadSubmissions}
                    className="bg-[#071a2a] text-yellow-500 font-black px-7 py-3 rounded-2xl hover:bg-[#0c2d48] transition-all"
                  >
                    Try again
                  </button>
                </div>
              ) : submissions.length === 0 ? (
                <div className="bg-gray-50 border border-gray-100 rounded-[32px] p-10 text-center">
                  <Inbox className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 font-medium">
                    You have not sent any feedback or issue reports yet. Anything you submit will
                    appear here with its status.
                  </p>
                </div>
              ) : (
                <ul className="space-y-4">
                  {submissions.map((item) => (
                    <li
                      key={item.id}
                      className="bg-white border border-gray-100 rounded-[28px] p-6 md:p-8 shadow-sm"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                        <h3 className="text-lg font-black text-[#071a2a]">{item.subject}</h3>
                        <StatusBadge status={item.status} />
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-bold text-gray-400 mb-3">
                        <span className="inline-flex items-center gap-1.5">
                          {item.type === 'ISSUE' ? (
                            <><AlertTriangle className="w-4 h-4 text-yellow-500" /> Issue report</>
                          ) : (
                            <><MessageSquare className="w-4 h-4 text-yellow-500" /> Feedback</>
                          )}
                        </span>
                        {item.type === 'FEEDBACK' && item.rating != null && (
                          <span className="inline-flex items-center gap-0.5" aria-label={`Rated ${item.rating} out of 5`}>
                            {[1, 2, 3, 4, 5].map((value) => (
                              <Star
                                key={value}
                                className={`w-4 h-4 ${
                                  value <= (item.rating ?? 0)
                                    ? 'text-yellow-500 fill-yellow-500'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </span>
                        )}
                        {item.trackingNumber && (
                          <Link
                            to={`/track/${item.trackingNumber}`}
                            className="inline-flex items-center gap-1.5 text-[#071a2a] hover:text-yellow-600"
                          >
                            <PackageSearch className="w-4 h-4" /> {item.trackingNumber}
                          </Link>
                        )}
                        <span>{formatDateTime(item.createdAt)}</span>
                      </div>
                      <p className="text-gray-600 font-medium leading-relaxed whitespace-pre-wrap">
                        {item.message}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
};

export default ContactSupport;
