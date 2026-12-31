import React from 'react';
import { BookOpen } from 'lucide-react';

interface Endpoint {
  method: 'GET' | 'POST' | 'PUT';
  path: string;
  access: string;
  description: string;
}

const endpoints: Endpoint[] = [
  { method: 'POST', path: '/auth/login', access: 'Public', description: 'Sign in with email and password; returns a JWT.' },
  { method: 'POST', path: '/auth/forgot-password', access: 'Public', description: 'Send a password-reset one-time code to the account email.' },
  { method: 'GET', path: '/deliveries/agent/my', access: 'Delivery Agent', description: 'Deliveries assigned to the signed-in agent.' },
  { method: 'PUT', path: '/deliveries/{trackingNumber}/status?status=', access: 'Delivery Agent', description: 'Update a shipment status (PICKED_UP, IN_TRANSIT, OUT_FOR_DELIVERY, DELIVERED, …).' },
  { method: 'GET', path: '/auth/my-activity', access: 'Signed in', description: 'Actions recorded on your account.' },
  { method: 'GET', path: '/auth/profile', access: 'Signed in', description: 'Your profile.' },
  { method: 'PUT', path: '/auth/profile', access: 'Signed in', description: 'Update your profile details.' },
  { method: 'POST', path: '/feedback', access: 'Customer + Delivery Agent', description: 'Send feedback or report an issue: { type, rating?, subject, message, trackingNumber? }.' },
  { method: 'GET', path: '/feedback/my', access: 'Signed in', description: 'Your own feedback and issue submissions with their status.' },
];

const methodClass: Record<Endpoint['method'], string> = {
  GET: 'bg-blue-50 text-blue-600 border-blue-100',
  POST: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  PUT: 'bg-amber-50 text-amber-600 border-amber-100',
};

const ApiDocs: React.FC = () => (
  <div className="min-h-screen bg-white py-12">
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-2 text-yellow-500 font-bold mb-4 uppercase tracking-widest text-sm">
        <BookOpen className="w-4 h-4" /> Delivery Agent
      </div>
      <h1 className="text-5xl font-black text-[#071a2a] mb-4">API Docs</h1>
      <p className="text-gray-500 font-medium mb-10">SmartCourier API reference for delivery agents.</p>

      <div className="grid md:grid-cols-3 gap-4 mb-10">
        <div className="bg-gray-50/60 border border-gray-100 rounded-[24px] p-5">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Base URL</p>
          <code className="text-sm font-black text-[#071a2a] break-all">http://localhost:8080</code>
          <p className="text-xs font-medium text-gray-500 mt-1">All requests go through the API gateway.</p>
        </div>
        <div className="bg-gray-50/60 border border-gray-100 rounded-[24px] p-5">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Authentication</p>
          <code className="text-sm font-black text-[#071a2a] break-all">Authorization: Bearer &lt;JWT&gt;</code>
          <p className="text-xs font-medium text-gray-500 mt-1">Token from POST /auth/login.</p>
        </div>
        <div className="bg-gray-50/60 border border-gray-100 rounded-[24px] p-5">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Response shape</p>
          <code className="text-sm font-black text-[#071a2a] break-all">{'{ data: ..., message: ... }'}</code>
          <p className="text-xs font-medium text-gray-500 mt-1">Payloads are wrapped; read the data field.</p>
        </div>
      </div>

      <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                {['Method', 'Endpoint', 'Access', 'Description'].map((head) => (
                  <th
                    key={head}
                    className="px-5 py-4 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]"
                  >
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {endpoints.map((endpoint) => (
                <tr key={`${endpoint.method} ${endpoint.path}`} className="hover:bg-yellow-50/40 transition-all">
                  <td className="px-5 py-4">
                    <span
                      className={`px-3 py-1 rounded-full border text-[10px] font-black tracking-widest ${methodClass[endpoint.method]}`}
                    >
                      {endpoint.method}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <code className="text-sm font-bold text-[#071a2a] break-all">{endpoint.path}</code>
                  </td>
                  <td className="px-5 py-4 text-xs font-black text-gray-500 whitespace-nowrap">{endpoint.access}</td>
                  <td className="px-5 py-4 text-sm font-medium text-gray-600">{endpoint.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
);

export default ApiDocs;
