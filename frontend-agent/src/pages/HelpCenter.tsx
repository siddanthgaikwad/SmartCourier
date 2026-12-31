import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ChevronDown, LifeBuoy, MessageSquare } from 'lucide-react';

interface Faq {
  question: string;
  answer: string;
}

const faqs: Faq[] = [
  {
    question: 'Where do I see deliveries assigned to me?',
    answer:
      'Open My Deliveries from the top menu. Every shipment an Admin assigns to you appears there; use the All / Active / Delivered filters to focus on what still needs work.',
  },
  {
    question: 'How do I update a shipment status?',
    answer:
      'On My Deliveries, pick the new status for the shipment and confirm the update. Move through BOOKED → PICKED_UP → IN_TRANSIT → OUT_FOR_DELIVERY → DELIVERED as the parcel moves, so the customer tracking stays accurate.',
  },
  {
    question: 'What if a delivery is delayed, fails, or is returned?',
    answer:
      'Set the status to DELAYED, FAILED, or RETURNED so the Admin team can see it needs attention, then report the details from Contact Support with the tracking number.',
  },
  {
    question: 'A delivery I expect is not in my list. What now?',
    answer:
      'Assignments are made by an Admin. Refresh My Deliveries first; if it is still missing, send a message from Contact Support with the tracking number so the Admin can check the assignment.',
  },
  {
    question: 'How do I report a problem or send feedback?',
    answer:
      'Use Contact Support: choose Feedback to rate your experience, or Report an Issue for a problem. Add the tracking number when it is about a specific shipment. Your submissions and their status stay visible on that page.',
  },
  {
    question: 'Where can I see my past actions?',
    answer:
      'My Activity lists the actions recorded on your account, such as status updates, newest first.',
  },
  {
    question: 'How do I update my phone number or address?',
    answer:
      'Open Profile, edit your details, and save. Keeping your phone current matters — Admins and customers may need to reach you during a delivery.',
  },
  {
    question: 'I forgot my password. What do I do?',
    answer:
      'Sign out and use Forgot Password on the login page. A one-time code is sent to your account email; enter it with a new password to regain access.',
  },
];

const HelpCenter: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-white py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-yellow-500 font-bold mb-4 uppercase tracking-widest text-sm">
          <LifeBuoy className="w-4 h-4" /> Delivery Agent
        </div>
        <h1 className="text-5xl font-black text-[#071a2a] mb-4">Help Center</h1>
        <p className="text-gray-500 font-medium mb-8">
          Quick answers for delivery agents. Still stuck? Message the Admin team from Contact Support.
        </p>

        <div className="flex flex-wrap gap-3 mb-10">
          <Link
            to="/contact-support"
            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-[#071a2a] font-black py-3 px-6 rounded-2xl shadow-lg transition-all text-sm"
          >
            <MessageSquare className="w-4 h-4" /> Contact Support
          </Link>
          <Link
            to="/api-docs"
            className="flex items-center gap-2 bg-gray-50 hover:bg-gray-100 text-[#071a2a] border border-gray-100 font-black py-3 px-6 rounded-2xl transition-all text-sm"
          >
            <BookOpen className="w-4 h-4" /> API Docs
          </Link>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const open = openIndex === index;
            return (
              <div key={faq.question} className="border border-gray-100 rounded-[24px] overflow-hidden bg-white shadow-sm">
                <button
                  onClick={() => setOpenIndex(open ? null : index)}
                  className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left hover:bg-yellow-50/50 transition-all"
                >
                  <span className="font-black text-[#071a2a]">{faq.question}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-yellow-600 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
                  />
                </button>
                {open && (
                  <p className="px-6 pb-5 text-sm font-medium text-gray-600 leading-relaxed">{faq.answer}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default HelpCenter;
