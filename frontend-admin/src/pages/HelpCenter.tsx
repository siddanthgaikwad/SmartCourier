import { useState } from "react";
import { Link } from "react-router-dom";
import { LifeBuoy, ChevronDown, FileText, LayoutDashboard, BookOpen } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

interface Faq {
  question: string;
  answer: string;
}

const faqs: Faq[] = [
  {
    question: "What is the difference between Super Admin and Admin?",
    answer:
      "The Super Admin is the CEO role: oversight only — Dashboard, Reports, Activity, and creating Admin accounts. Admins run daily operations: deliveries, users, delivery agents, and resolving customer feedback and issues.",
  },
  {
    question: "Where do I see income and customer spend?",
    answer:
      "Open Reports. The top cards show total and pending income, delivery counts, average rating, and open issues. Below them, the Customer Report lists deliveries and total spend per customer.",
  },
  {
    question: "How do customer feedback and issues get resolved?",
    answer:
      "They appear in Reports under Feedback & Issues. An Admin clicks Resolve once the customer has been helped; the open-issue count then updates. The Super Admin can read everything there but does not resolve items — that is an Admin task.",
  },
  {
    question: "How do I export a delivery report?",
    answer:
      "In Reports, pick a start and end date, click Generate Report, then Export CSV. The file contains tracking ID, sender, receiver, status, and city for every delivery in that range.",
  },
  {
    question: "How do I find one shipment quickly?",
    answer:
      "Use the tracking search at the top of any page: enter the tracking ID and press Search to open its full tracking history and documents.",
  },
  {
    question: "How are delivery agents created and assigned?",
    answer:
      "Admins create delivery agents from the Delivery Agents page, then assign an agent to a delivery from the Deliveries page. Agents sign in on the Delivery Agent portal and update shipment status as they move.",
  },
  {
    question: "What do the delivery statuses mean?",
    answer:
      "BOOKED → PICKED_UP → IN_TRANSIT → OUT_FOR_DELIVERY → DELIVERED is the normal journey. DELAYED, FAILED, and RETURNED mark deliveries that need Admin attention.",
  },
  {
    question: "I forgot my password. What do I do?",
    answer:
      "Sign out and use Forgot Password on the login page. A one-time code is sent to your account email; enter it with a new password to regain access.",
  },
];

const HelpCenter = () => {
  const { isSuperAdmin } = useAuth();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="bg-white rounded-[40px] shadow-2xl border border-gray-100 p-8">
        <div className="flex items-center gap-4 mb-2">
          <div className="p-3 bg-yellow-50 text-yellow-600 rounded-2xl shadow-sm border border-yellow-100">
            <LifeBuoy className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-blue-900 tracking-tighter">Help Center</h2>
            <p className="text-gray-500 font-bold">
              Answers for {isSuperAdmin ? "Super Admin (CEO)" : "Admin"} staff.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mt-6 mb-8">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 bg-gray-50 hover:bg-yellow-500 hover:text-[#071a2a] text-blue-900 border border-gray-100 font-black py-2.5 px-5 rounded-2xl transition-all text-sm"
          >
            <LayoutDashboard className="w-4 h-4" /> Dashboard
          </Link>
          <Link
            to="/reports"
            className="flex items-center gap-2 bg-gray-50 hover:bg-yellow-500 hover:text-[#071a2a] text-blue-900 border border-gray-100 font-black py-2.5 px-5 rounded-2xl transition-all text-sm"
          >
            <FileText className="w-4 h-4" /> Reports &amp; Feedback
          </Link>
          <Link
            to="/api-docs"
            className="flex items-center gap-2 bg-gray-50 hover:bg-yellow-500 hover:text-[#071a2a] text-blue-900 border border-gray-100 font-black py-2.5 px-5 rounded-2xl transition-all text-sm"
          >
            <BookOpen className="w-4 h-4" /> API Docs
          </Link>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const open = openIndex === index;
            return (
              <div key={faq.question} className="border border-gray-100 rounded-[24px] overflow-hidden">
                <button
                  onClick={() => setOpenIndex(open ? null : index)}
                  className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left hover:bg-blue-50/40 transition-all"
                >
                  <span className="font-black text-blue-900">{faq.question}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-yellow-600 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
                  />
                </button>
                {open && (
                  <p className="px-6 pb-5 text-sm font-medium text-gray-600 leading-relaxed">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <p className="text-sm font-bold text-gray-400 mt-8">
          Still stuck? Check the{" "}
          <Link to="/api-docs" className="text-blue-600 hover:text-yellow-600 font-black">
            API Docs
          </Link>{" "}
          for endpoint details, or review recent actions on the Activity page.
        </p>
      </div>
    </div>
  );
};

export default HelpCenter;
