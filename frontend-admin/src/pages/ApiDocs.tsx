import { BookOpen } from "lucide-react";

interface Endpoint {
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  access: string;
  description: string;
}

const endpoints: Endpoint[] = [
  { method: "POST", path: "/auth/login", access: "Public", description: "Sign in with email and password; returns a JWT." },
  { method: "POST", path: "/auth/forgot-password", access: "Public", description: "Send a password-reset one-time code to the account email." },
  { method: "GET", path: "/auth/profile", access: "Signed in", description: "Current user's profile." },
  { method: "PUT", path: "/auth/profile", access: "Signed in", description: "Update the current user's profile." },
  { method: "GET", path: "/auth/admin/activity", access: "Admin + Super Admin", description: "Staff activity log." },
  { method: "GET", path: "/admin/dashboard/stats", access: "Admin + Super Admin", description: "Dashboard headline statistics." },
  { method: "GET", path: "/admin/dashboard/deliveries/report?start=&end=", access: "Admin + Super Admin", description: "Deliveries created in a date range (Reports page, CSV export)." },
  { method: "GET", path: "/deliveries/reports/summary", access: "Admin + Super Admin", description: "Income, delivery counts by status, per-customer spend, and feedback totals." },
  { method: "GET", path: "/feedback/admin", access: "Admin + Super Admin", description: "All customer/agent feedback and issues." },
  { method: "PUT", path: "/feedback/admin/{id}/resolve", access: "Admin only", description: "Mark a feedback or issue item as resolved." },
  { method: "GET", path: "/admin/users", access: "Admin", description: "List users." },
  { method: "PUT", path: "/admin/users/{userId}/activate?active=", access: "Admin", description: "Activate or deactivate a user account." },
  { method: "PUT", path: "/deliveries/{trackingNumber}/assign", access: "Admin", description: "Assign a delivery agent to a shipment." },
  { method: "GET", path: "/deliveries/{trackingNumber}", access: "Signed in", description: "One delivery by tracking number." },
  { method: "GET", path: "/admin/dashboard/tracking/{trackingNumber}/history", access: "Admin + Super Admin", description: "Tracking event history for a shipment." },
];

const methodClass: Record<Endpoint["method"], string> = {
  GET: "bg-blue-50 text-blue-600 border-blue-100",
  POST: "bg-emerald-50 text-emerald-600 border-emerald-100",
  PUT: "bg-amber-50 text-amber-600 border-amber-100",
  DELETE: "bg-red-50 text-red-600 border-red-100",
};

const ApiDocs = () => (
  <div className="space-y-6 animate-fade-in-up">
    <div className="bg-white rounded-[40px] shadow-2xl border border-gray-100 p-8">
      <div className="flex items-center gap-4 mb-6">
        <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl shadow-sm border border-blue-100">
          <BookOpen className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-3xl font-black text-blue-900 tracking-tighter">API Docs</h2>
          <p className="text-gray-500 font-bold">SmartCourier API reference for staff.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <div className="bg-gray-50/60 border border-gray-100 rounded-[24px] p-5">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Base URL</p>
          <code className="text-sm font-black text-blue-900 break-all">http://localhost:8080</code>
          <p className="text-xs font-medium text-gray-500 mt-1">All requests go through the API gateway.</p>
        </div>
        <div className="bg-gray-50/60 border border-gray-100 rounded-[24px] p-5">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Authentication</p>
          <code className="text-sm font-black text-blue-900 break-all">Authorization: Bearer &lt;JWT&gt;</code>
          <p className="text-xs font-medium text-gray-500 mt-1">Token from POST /auth/login; role claims gate Admin vs Super Admin access.</p>
        </div>
        <div className="bg-gray-50/60 border border-gray-100 rounded-[24px] p-5">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Response shape</p>
          <code className="text-sm font-black text-blue-900 break-all">{"{ data: ..., message: ... }"}</code>
          <p className="text-xs font-medium text-gray-500 mt-1">Payloads are wrapped; read the data field.</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-100">
              {["Method", "Endpoint", "Access", "Description"].map((head) => (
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
              <tr key={`${endpoint.method} ${endpoint.path}`} className="hover:bg-blue-50/40 transition-all">
                <td className="px-5 py-4">
                  <span
                    className={`px-3 py-1 rounded-full border text-[10px] font-black tracking-widest ${methodClass[endpoint.method]}`}
                  >
                    {endpoint.method}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <code className="text-sm font-bold text-blue-900 break-all">{endpoint.path}</code>
                </td>
                <td className="px-5 py-4 text-xs font-black text-gray-500 whitespace-nowrap">
                  {endpoint.access}
                </td>
                <td className="px-5 py-4 text-sm font-medium text-gray-600">{endpoint.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

export default ApiDocs;
