import React from 'react';
import { Link } from 'react-router-dom';
import {
  LifeBuoy, PackageSearch, PackagePlus, IndianRupee, Clock,
  RotateCcw, UserRound, MessageSquare, ArrowRight, ChevronDown,
} from 'lucide-react';

interface Faq { q: string; a: React.ReactNode }
interface Section { icon: React.ReactNode; title: string; faqs: Faq[] }

const linkCls = 'font-bold text-[#071a2a] underline decoration-yellow-500 decoration-2 underline-offset-2 hover:text-yellow-600';

const SECTIONS: Section[] = [
  {
    icon: <PackageSearch className="w-6 h-6" />,
    title: 'Tracking your package',
    faqs: [
      {
        q: 'How do I track my shipment?',
        a: <>Enter your tracking number in the tracking box on the <Link to="/#tracking-section" className={linkCls}>home page</Link>, or open <Link to="/dashboard" className={linkCls}>My Dashboard</Link> after logging in and select the shipment. You will see its current status and a timeline of every update.</>,
      },
      {
        q: 'Where do I find my tracking number?',
        a: 'Your tracking number is shown as soon as your booking is confirmed, on the invoice for that shipment, and next to the shipment in My Dashboard.',
      },
      {
        q: 'My tracking status has not changed for a while. What should I do?',
        a: <>Statuses update as your package moves between pickup, transit and delivery. If there has been no update for an unusually long time, please <Link to="/contact-support" className={linkCls}>contact support</Link> and include your tracking number so we can look into it.</>,
      },
      {
        q: 'What do the shipment statuses mean?',
        a: 'Pending means your booking is confirmed and awaiting pickup. Shipped and In Transit mean your package is on its way. Delivered means it has reached the receiver, and the tracking page shows the delivery details.',
      },
    ],
  },
  {
    icon: <PackagePlus className="w-6 h-6" />,
    title: 'Booking a shipment',
    faqs: [
      {
        q: 'How do I book a shipment?',
        a: <>Log in, open <Link to="/create-shipment" className={linkCls}>Book a Shipment</Link>, and enter the sender and receiver details along with the package weight and description. The price is shown before you confirm, and you receive a tracking number and invoice once the booking is complete.</>,
      },
      {
        q: 'What details do I need to book?',
        a: 'The sender and receiver names and addresses (including city, state and PIN code), the receiver\u2019s phone number, and the package weight and a short description of its contents.',
      },
      {
        q: 'Can I change or cancel a booking after confirming it?',
        a: <>If you need to correct an address or cancel a booking, please <Link to="/contact-support" className={linkCls}>contact support</Link> as soon as possible with your tracking number. Changes are easiest before the package is picked up.</>,
      },
      {
        q: 'What should I not send?',
        a: 'Please do not send prohibited or dangerous items, including flammable materials, illegal goods, cash, or perishable items that cannot withstand transit. If you are unsure about an item, ask us before booking.',
      },
    ],
  },
  {
    icon: <IndianRupee className="w-6 h-6" />,
    title: 'Pricing and payment',
    faqs: [
      {
        q: 'How is the shipping price calculated?',
        a: <>The price is based on the package weight. See the full table on our <Link to="/shipping-rates" className={linkCls}>Shipping Rates</Link> page. The exact amount for your shipment is always shown before you confirm the booking and on your invoice.</>,
      },
      {
        q: 'What payment options are available?',
        a: 'You can pay online when you book, or choose Pay on Delivery and pay in cash when the package arrives.',
      },
      {
        q: 'Where can I get my invoice?',
        a: 'Open the shipment from My Dashboard and choose Download Invoice, or open the invoice link shown after booking. The invoice shows the amount, weight, payment method and payment status.',
      },
    ],
  },
  {
    icon: <Clock className="w-6 h-6" />,
    title: 'Delivery times',
    faqs: [
      {
        q: 'How long will my delivery take?',
        a: 'Delivery time depends on the distance between the pickup and delivery locations and on service availability in those areas. You can follow progress at any time on the tracking page, which shows the latest status and location updates.',
      },
      {
        q: 'What happens if the receiver is unavailable?',
        a: <>Our delivery partner will attempt delivery at the address provided. If the receiver cannot be reached, please <Link to="/contact-support" className={linkCls}>contact support</Link> with your tracking number so we can help arrange the next step.</>,
      },
      {
        q: 'My package shows as delivered but I have not received it. What now?',
        a: <>Check the delivery details on the tracking page first, including who received the package. If something still looks wrong, <Link to="/contact-support" className={linkCls}>report an issue</Link> with your tracking number and we will investigate.</>,
      },
    ],
  },
  {
    icon: <RotateCcw className="w-6 h-6" />,
    title: 'Refunds',
    faqs: [
      {
        q: 'When am I eligible for a refund?',
        a: 'If a paid booking is cancelled before pickup, or a shipment cannot be completed due to an issue on our side, the amount you paid for that shipment is eligible for a refund to your original payment method.',
      },
      {
        q: 'How do I request a refund?',
        a: <>Send us a message through <Link to="/contact-support" className={linkCls}>Contact Support</Link> with your tracking number and a short explanation. We will review the shipment and confirm the outcome with you.</>,
      },
      {
        q: 'I chose Pay on Delivery. Do I need a refund if I cancel?',
        a: 'No. With Pay on Delivery nothing is charged in advance, so there is nothing to refund if the booking is cancelled before delivery.',
      },
    ],
  },
  {
    icon: <UserRound className="w-6 h-6" />,
    title: 'Account and OTP',
    faqs: [
      {
        q: 'Why do I need an account?',
        a: 'An account keeps your shipments, invoices and activity together, so you can book, track and get help for your packages in one place.',
      },
      {
        q: 'I did not receive my verification code (OTP). What should I do?',
        a: 'Check that the email address you entered is correct, look in your spam or promotions folder, and use the resend option on the verification screen. If the code still does not arrive, wait a few minutes and try again.',
      },
      {
        q: 'My verification code has expired or is not accepted.',
        a: 'Request a new code using the resend option and enter the most recent code you received. Older codes stop working once a new one is issued.',
      },
      {
        q: 'I forgot my password.',
        a: <>Use the <Link to="/forgot-password" className={linkCls}>Forgot Password</Link> option on the login page and follow the instructions sent to your email.</>,
      },
      {
        q: 'How do I update my profile details?',
        a: <>Log in and open <Link to="/profile" className={linkCls}>My Profile</Link> to update your contact details and address. Keeping your address current helps pickups go smoothly.</>,
      },
    ],
  },
];

const HelpCenter: React.FC = () => (
  <div className="bg-white min-h-screen py-12 lg:py-20">
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-14">
        <div className="w-16 h-16 bg-yellow-500 rounded-3xl flex items-center justify-center text-[#071a2a] mx-auto mb-6 shadow-lg">
          <LifeBuoy className="w-8 h-8" />
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-[#071a2a] tracking-tighter mb-4">Help Center</h1>
        <p className="text-gray-500 font-medium max-w-2xl mx-auto leading-relaxed">
          Answers to the most common questions about tracking, booking, pricing, delivery,
          refunds and your account.
        </p>
        <div className="flex flex-wrap justify-center gap-4 mt-8">
          <Link to="/#tracking-section" className="bg-[#071a2a] text-yellow-500 font-black px-7 py-3.5 rounded-2xl hover:bg-[#0c2d48] transition-all inline-flex items-center gap-2">
            <PackageSearch className="w-5 h-5" /> Track a package
          </Link>
          <Link to="/contact-support" className="bg-yellow-500 text-[#071a2a] font-black px-7 py-3.5 rounded-2xl hover:bg-yellow-400 transition-all inline-flex items-center gap-2">
            <MessageSquare className="w-5 h-5" /> Contact Support
          </Link>
        </div>
      </div>

      <div className="space-y-10">
        {SECTIONS.map((section) => (
          <section key={section.title} className="bg-gray-50 border border-gray-100 rounded-[32px] p-6 md:p-10">
            <h2 className="text-2xl font-black text-[#071a2a] flex items-center gap-4 mb-6">
              <span className="w-12 h-12 bg-yellow-500 rounded-2xl flex items-center justify-center text-[#071a2a] flex-shrink-0">
                {section.icon}
              </span>
              {section.title}
            </h2>
            <div className="space-y-3">
              {section.faqs.map((faq) => (
                <details key={faq.q} className="group bg-white border border-gray-100 rounded-2xl">
                  <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-6 py-4 font-bold text-[#071a2a] [&::-webkit-details-marker]:hidden">
                    {faq.q}
                    <ChevronDown className="w-5 h-5 text-yellow-500 flex-shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="px-6 pb-5 text-gray-600 font-medium leading-relaxed">{faq.a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="bg-[#071a2a] rounded-[32px] p-8 md:p-12 mt-12 text-center">
        <h2 className="text-2xl md:text-3xl font-black text-white mb-3">Still need help?</h2>
        <p className="text-gray-400 font-medium max-w-xl mx-auto mb-8">
          Send us your feedback or report an issue with a shipment, and our support team will
          get back to you.
        </p>
        <Link to="/contact-support" className="bg-yellow-500 text-[#071a2a] font-black px-8 py-4 rounded-2xl hover:bg-yellow-400 transition-all inline-flex items-center gap-2">
          Contact Support <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    </div>
  </div>
);

export default HelpCenter;
