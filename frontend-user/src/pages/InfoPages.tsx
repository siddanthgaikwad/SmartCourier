import React from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee, MapPin, ShieldCheck, ScrollText, MessageSquare, PackagePlus,
} from 'lucide-react';

const linkCls =
  'font-bold text-[#071a2a] underline decoration-yellow-500 decoration-2 underline-offset-2 hover:text-yellow-600';

interface InfoSection { heading: string; body: React.ReactNode }

const InfoPage: React.FC<{
  icon: React.ReactNode;
  title: string;
  intro: string;
  sections: InfoSection[];
  children?: React.ReactNode;
}> = ({ icon, title, intro, sections, children }) => (
  <div className="bg-white min-h-screen py-12 lg:py-20">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <div className="w-16 h-16 bg-yellow-500 rounded-3xl flex items-center justify-center text-[#071a2a] mx-auto mb-6 shadow-lg">
          {icon}
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-[#071a2a] tracking-tighter mb-4">{title}</h1>
        <p className="text-gray-500 font-medium max-w-2xl mx-auto leading-relaxed">{intro}</p>
      </div>

      {children}

      <div className="space-y-4">
        {sections.map((section) => (
          <section key={section.heading} className="bg-gray-50 border border-gray-100 rounded-[28px] p-6 md:p-8">
            <h2 className="text-xl font-black text-[#071a2a] mb-3">{section.heading}</h2>
            <div className="text-gray-600 font-medium leading-relaxed space-y-3">{section.body}</div>
          </section>
        ))}
      </div>

      <div className="text-center mt-12">
        <p className="text-gray-500 font-medium mb-5">Questions about anything on this page?</p>
        <Link
          to="/contact-support"
          className="bg-yellow-500 text-[#071a2a] font-black px-8 py-4 rounded-2xl hover:bg-yellow-400 transition-all inline-flex items-center gap-2"
        >
          <MessageSquare className="w-5 h-5" /> Contact Support
        </Link>
      </div>
    </div>
  </div>
);

/* ------------------------------------------------------------------ */
/* Shipping Rates                                                      */
/* ------------------------------------------------------------------ */

const RATES: { weight: string; price: string }[] = [
  { weight: 'Up to 0.5 kg', price: '₹49' },
  { weight: 'Over 0.5 kg, up to 2 kg', price: '₹99' },
  { weight: 'Over 2 kg, up to 5 kg', price: '₹199' },
  { weight: 'Over 5 kg, up to 10 kg', price: '₹399' },
  { weight: 'Over 10 kg', price: '₹399 + ₹40 per additional kg' },
];

export const ShippingRates: React.FC = () => (
  <InfoPage
    icon={<IndianRupee className="w-8 h-8" />}
    title="Shipping Rates"
    intro="Simple, weight-based pricing. The exact amount for your shipment is shown before you confirm your booking and on your invoice."
    sections={[
      {
        heading: 'How pricing works',
        body: (
          <p>
            Your shipping price is based on the weight of your package, using the table above.
            Enter the package weight when you book and the price updates instantly, so there are
            no surprises at checkout.
          </p>
        ),
      },
      {
        heading: 'Payment options',
        body: (
          <p>
            Pay online when you book, or choose Pay on Delivery and pay in cash when the package
            arrives. Either way, your invoice shows the amount, weight, payment method and
            payment status for the shipment.
          </p>
        ),
      },
      {
        heading: 'Refunds',
        body: (
          <p>
            If a paid booking is cancelled before pickup, or a shipment cannot be completed due
            to an issue on our side, the amount paid is eligible for a refund to the original
            payment method. See the{' '}
            <Link to="/help" className={linkCls}>Help Center</Link> for details, or{' '}
            <Link to="/contact-support" className={linkCls}>contact support</Link> with your
            tracking number.
          </p>
        ),
      },
    ]}
  >
    <div className="bg-white border border-gray-100 rounded-[28px] shadow-sm overflow-hidden mb-10">
      <table className="w-full text-left">
        <thead>
          <tr className="bg-[#071a2a]">
            <th className="px-6 md:px-8 py-4 text-[10px] font-black text-yellow-500 uppercase tracking-[0.2em]">
              Package weight
            </th>
            <th className="px-6 md:px-8 py-4 text-[10px] font-black text-yellow-500 uppercase tracking-[0.2em]">
              Price
            </th>
          </tr>
        </thead>
        <tbody>
          {RATES.map((rate) => (
            <tr key={rate.weight} className="border-b border-gray-50 last:border-0">
              <td className="px-6 md:px-8 py-4 font-bold text-[#071a2a]">{rate.weight}</td>
              <td className="px-6 md:px-8 py-4 font-black text-[#071a2a]">{rate.price}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <div className="text-center mb-10">
      <Link
        to="/create-shipment"
        className="bg-[#071a2a] text-yellow-500 font-black px-8 py-4 rounded-2xl hover:bg-[#0c2d48] transition-all inline-flex items-center gap-2"
      >
        <PackagePlus className="w-5 h-5" /> Book a shipment
      </Link>
    </div>
  </InfoPage>
);

/* ------------------------------------------------------------------ */
/* Service Points                                                      */
/* ------------------------------------------------------------------ */

export const ServicePoints: React.FC = () => (
  <InfoPage
    icon={<MapPin className="w-8 h-8" />}
    title="Service Points"
    intro="SmartCourier arranges doorstep pickup and delivery for addresses across India, subject to service availability for the pickup and delivery PIN codes."
    sections={[
      {
        heading: 'Doorstep pickup and delivery',
        body: (
          <p>
            You do not need to visit a service point to send a package. Book your shipment
            online, and pickup is arranged from the sender address you provide. Delivery is made
            directly to the receiver address on the booking.
          </p>
        ),
      },
      {
        heading: 'Checking serviceability',
        body: (
          <p>
            Service availability depends on the pickup and delivery PIN codes. The surest way to
            check is to start a booking with the sender and receiver addresses, or{' '}
            <Link to="/contact-support" className={linkCls}>contact support</Link> with the two
            PIN codes and we will confirm coverage for you.
          </p>
        ),
      },
      {
        heading: 'Preparing your package for pickup',
        body: (
          <>
            <p>
              Pack your items securely, seal the package, and make sure the receiver name,
              address and phone number on your booking are accurate. Accurate details help our
              delivery partner reach the receiver without delays.
            </p>
            <p>
              Once your booking is confirmed you receive a tracking number, and you can follow
              every update from pickup to delivery on the tracking page.
            </p>
          </>
        ),
      },
    ]}
  />
);

/* ------------------------------------------------------------------ */
/* Privacy Policy                                                      */
/* ------------------------------------------------------------------ */

export const PrivacyPolicy: React.FC = () => (
  <InfoPage
    icon={<ShieldCheck className="w-8 h-8" />}
    title="Privacy Policy"
    intro="This policy explains what information SmartCourier collects, why we collect it, and the choices you have."
    sections={[
      {
        heading: 'Information we collect',
        body: (
          <>
            <p>
              When you create an account, we collect your name, email address, phone number and
              address. When you book a shipment, we collect the sender and receiver details,
              package information and payment details needed to complete the delivery.
            </p>
            <p>
              When you contact support, we keep your message and any tracking number you share
              so we can respond and follow up.
            </p>
          </>
        ),
      },
      {
        heading: 'How we use your information',
        body: (
          <p>
            We use your information to create and secure your account, arrange pickup and
            delivery, show you tracking updates and invoices, process payments and refunds, and
            respond to your support requests. We do not sell your personal information.
          </p>
        ),
      },
      {
        heading: 'What you can see',
        body: (
          <p>
            Your dashboard, activity and support submissions show only your own shipments and
            messages. Tracking information for a shipment is available to the customer who
            booked it.
          </p>
        ),
      },
      {
        heading: 'Sharing information',
        body: (
          <p>
            We share only the details needed to complete your delivery, such as the receiver
            name, address and phone number with the delivery partner handling your package, and
            payment information with our payment provider when you pay online.
          </p>
        ),
      },
      {
        heading: 'Your choices',
        body: (
          <p>
            You can review and update your profile details at any time from{' '}
            <Link to="/profile" className={linkCls}>My Profile</Link>. For questions about your
            information, or to request a correction, please{' '}
            <Link to="/contact-support" className={linkCls}>contact support</Link>.
          </p>
        ),
      },
    ]}
  />
);

/* ------------------------------------------------------------------ */
/* Terms of Service                                                    */
/* ------------------------------------------------------------------ */

export const TermsOfService: React.FC = () => (
  <InfoPage
    icon={<ScrollText className="w-8 h-8" />}
    title="Terms of Service"
    intro="These terms apply when you create an account and book shipments with SmartCourier."
    sections={[
      {
        heading: 'Your account',
        body: (
          <p>
            You are responsible for keeping your account details accurate and your password
            confidential. Activity carried out through your account is treated as yours, so
            please contact support promptly if you believe your account has been used without
            your permission.
          </p>
        ),
      },
      {
        heading: 'Bookings and pricing',
        body: (
          <p>
            A booking is confirmed once you receive a tracking number. Prices are based on
            package weight as shown on our{' '}
            <Link to="/shipping-rates" className={linkCls}>Shipping Rates</Link> page and are
            confirmed before you complete your booking. Please provide accurate sender, receiver
            and package details; incorrect details may delay or prevent delivery.
          </p>
        ),
      },
      {
        heading: 'Items you may not send',
        body: (
          <p>
            You must not send prohibited or dangerous items, including flammable materials,
            illegal goods, cash, or perishable items that cannot withstand transit. Shipments
            containing such items may be refused or returned.
          </p>
        ),
      },
      {
        heading: 'Delivery',
        body: (
          <p>
            Delivery times depend on distance and service availability, and tracking updates
            show the latest status of your shipment. If delivery cannot be completed because
            the receiver is unavailable or the address is incorrect, we will help you arrange
            the next step through support.
          </p>
        ),
      },
      {
        heading: 'Payments and refunds',
        body: (
          <p>
            You may pay online at booking or in cash on delivery. If a paid booking is
            cancelled before pickup, or a shipment cannot be completed due to an issue on our
            side, the amount paid is eligible for a refund to the original payment method.
          </p>
        ),
      },
      {
        heading: 'Support',
        body: (
          <p>
            For feedback, issues with a shipment, or questions about these terms, please use{' '}
            <Link to="/contact-support" className={linkCls}>Contact Support</Link> and include
            your tracking number where relevant.
          </p>
        ),
      },
    ]}
  />
);
