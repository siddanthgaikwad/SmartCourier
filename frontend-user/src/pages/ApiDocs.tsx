import React from 'react';
import { Link } from 'react-router-dom';
import { Code2, KeyRound, MessageSquare } from 'lucide-react';
import { API_BASE_URL } from '../services/api';

interface Endpoint { method: string; path: string; description: string; auth: boolean }
interface Group { title: string; endpoints: Endpoint[] }

const GROUPS: Group[] = [
  {
    title: 'Authentication & account',
    endpoints: [
      { method: 'POST', path: '/auth/signup', description: 'Create a new customer account.', auth: false },
      { method: 'POST', path: '/auth/login', description: 'Log in and receive an access token.', auth: false },
      { method: 'POST', path: '/auth/verify-otp', description: 'Verify an account with the one-time code sent to the customer\u2019s email.', auth: false },
      { method: 'POST', path: '/auth/resend-otp', description: 'Resend the one-time verification code.', auth: false },
      { method: 'GET', path: '/auth/profile', description: 'Get the logged-in customer\u2019s profile.', auth: true },
      { method: 'PUT', path: '/auth/profile', description: 'Update the logged-in customer\u2019s profile.', auth: true },
      { method: 'GET', path: '/auth/my-activity', description: 'List recent shipment updates for the logged-in customer.', auth: true },
    ],
  },
  {
    title: 'Deliveries',
    endpoints: [
      { method: 'POST', path: '/deliveries', description: 'Book a new shipment and receive its tracking number.', auth: true },
      { method: 'GET', path: '/deliveries/my', description: 'List all shipments booked by the logged-in customer.', auth: true },
      { method: 'GET', path: '/deliveries/my/active', description: 'List the customer\u2019s shipments that are still in progress.', auth: true },
      { method: 'GET', path: '/deliveries/my/delivered', description: 'List the customer\u2019s delivered shipments.', auth: true },
      { method: 'GET', path: '/deliveries/{trackingNumber}', description: 'Get the details of one shipment by tracking number.', auth: true },
    ],
  },
  {
    title: 'Tracking',
    endpoints: [
      { method: 'GET', path: '/tracking/{trackingNumber}', description: 'Get the tracking timeline for a shipment, newest update first.', auth: true },
    ],
  },
  {
    title: 'Invoice',
    endpoints: [
      { method: 'GET', path: '/deliveries/{trackingNumber}/invoice', description: 'Get the invoice for a shipment, including amount and payment status.', auth: true },
    ],
  },
  {
    title: 'Feedback & support',
    endpoints: [
      { method: 'POST', path: '/feedback', description: 'Submit feedback or report an issue. Body: type (FEEDBACK or ISSUE), subject, message, and optionally rating (1\u20135) and trackingNumber.', auth: true },
      { method: 'GET', path: '/feedback/my', description: 'List the logged-in customer\u2019s own feedback and issue submissions, with their status.', auth: true },
    ],
  },
];

const methodCls = (method: string) =>
  method === 'GET'
    ? 'bg-green-100 text-green-800 border-green-200'
    : method === 'PUT'
      ? 'bg-blue-100 text-blue-800 border-blue-200'
      : 'bg-yellow-100 text-yellow-800 border-yellow-200';

const ApiDocs: React.FC = () => (
  <div className="bg-white min-h-screen py-12 lg:py-20">
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <div className="w-16 h-16 bg-yellow-500 rounded-3xl flex items-center justify-center text-[#071a2a] mx-auto mb-6 shadow-lg">
          <Code2 className="w-8 h-8" />
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-[#071a2a] tracking-tighter mb-4">API Documentation</h1>
        <p className="text-gray-500 font-medium max-w-2xl mx-auto leading-relaxed">
          The SmartCourier API powers booking, tracking, invoices and customer support.
          All requests and responses use JSON.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        <div className="bg-[#071a2a] rounded-[28px] p-8">
          <h2 className="text-[10px] font-black text-yellow-500 uppercase tracking-[0.2em] mb-3">Base URL</h2>
          <code className="text-white font-bold break-all">{API_BASE_URL}</code>
          <p className="text-gray-400 text-sm font-medium mt-4 leading-relaxed">
            Every endpoint below is relative to this base URL.
          </p>
        </div>
        <div className="bg-gray-50 border border-gray-100 rounded-[28px] p-8">
          <h2 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-yellow-500" /> Authentication
          </h2>
          <p className="text-gray-600 font-medium leading-relaxed">
            Log in via <code className="font-bold text-[#071a2a]">POST /auth/login</code> to receive an
            access token, then send it on protected requests as{' '}
            <code className="font-bold text-[#071a2a]">Authorization: Bearer &lt;token&gt;</code>.
            Endpoints marked <span className="font-black text-[#071a2a]">Auth</span> below require a
            valid customer token. Never share your token with anyone.
          </p>
        </div>
      </div>

      <div className="bg-gray-50 border border-gray-100 rounded-[28px] p-8 mb-12">
        <h2 className="text-lg font-black text-[#071a2a] mb-3">Response format</h2>
        <p className="text-gray-600 font-medium leading-relaxed">
          Successful responses wrap their payload in a <code className="font-bold text-[#071a2a]">data</code> field.
          Errors return a message describing what went wrong, together with an appropriate HTTP
          status code.
        </p>
        <pre className="bg-[#071a2a] text-gray-200 rounded-2xl p-5 mt-5 overflow-x-auto text-sm font-medium">{`{
  "data": { }
}`}</pre>
      </div>

      <div className="space-y-10">
        {GROUPS.map((group) => (
          <section key={group.title}>
            <h2 className="text-2xl font-black text-[#071a2a] mb-5">{group.title}</h2>
            <div className="bg-white border border-gray-100 rounded-[28px] shadow-sm overflow-hidden overflow-x-auto">
              <table className="w-full text-left min-w-[640px]">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Method</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Path</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Description</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Access</th>
                  </tr>
                </thead>
                <tbody>
                  {group.endpoints.map((endpoint) => (
                    <tr key={`${endpoint.method} ${endpoint.path}`} className="border-b border-gray-50 last:border-0">
                      <td className="px-6 py-4">
                        <span className={`text-[10px] font-black px-2.5 py-1 rounded-full border ${methodCls(endpoint.method)}`}>
                          {endpoint.method}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <code className="font-bold text-[#071a2a] whitespace-nowrap">{endpoint.path}</code>
                      </td>
                      <td className="px-6 py-4 text-gray-600 font-medium">{endpoint.description}</td>
                      <td className="px-6 py-4 font-bold text-gray-500 whitespace-nowrap">
                        {endpoint.auth ? 'Auth' : 'Public'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>

      <div className="bg-[#071a2a] rounded-[32px] p-8 md:p-12 mt-12 text-center">
        <h2 className="text-2xl font-black text-white mb-3">Questions about the API?</h2>
        <p className="text-gray-400 font-medium max-w-xl mx-auto mb-8">
          Reach out through Contact Support and our team will help.
        </p>
        <Link to="/contact-support" className="bg-yellow-500 text-[#071a2a] font-black px-8 py-4 rounded-2xl hover:bg-yellow-400 transition-all inline-flex items-center gap-2">
          <MessageSquare className="w-5 h-5" /> Contact Support
        </Link>
      </div>
    </div>
  </div>
);

export default ApiDocs;
