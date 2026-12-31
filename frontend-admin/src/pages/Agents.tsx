import React, { useState } from 'react';
import { Truck, UserPlus, User, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDate } from '../utils/dateFormat';
import { useAuth } from '../contexts/AuthContext';
import { useAgents } from '../hooks/useAgents';
import { useAdminSignup } from '../hooks/useAdminSignup';
import LoadingSpinner from '../components/LoadingSpinner';

const inputClass =
  'w-full bg-gray-50 border-2 border-gray-100 rounded-2xl py-3 pl-12 pr-4 font-bold text-blue-900 focus:bg-white focus:border-yellow-500 focus:ring-4 focus:ring-yellow-500/10 outline-none transition-all';

const AgentsPage = () => {
  const { isAdmin } = useAuth();
  const { agents, loading, refresh } = useAgents();
  const { loading: creating, handleSignup } = useAdminSignup();
  const [form, setForm] = useState({ name: '', email: '' });
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const visibleAgents = agents.filter((agent) =>
    statusFilter === 'ALL' ? true : statusFilter === 'ACTIVE' ? agent.active === true : agent.active === false,
  );
  const agentCards = [
    { label: 'All Agents', filter: 'ALL' as const, value: agents.length },
    { label: 'Active', filter: 'ACTIVE' as const, value: agents.filter((a) => a.active === true).length },
    { label: 'Inactive', filter: 'INACTIVE' as const, value: agents.filter((a) => a.active === false).length },
  ];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    // Backend auto-generates the agent password (any typed password was
    // ignored), so only name + email are collected here. The placeholder
    // satisfies DTO validation; it is never used as the login password.
    const ok = await handleSignup(
      form.name,
      form.email,
      'auto-generated',
      'auto-generated',
      'ROLE_DELIVERY_AGENT',
    );
    if (ok) {
      toast.success('Delivery agent created! A secure password has been auto-generated and emailed to the agent.');
      setForm({ name: '', email: '' });
      refresh();
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-4xl font-black text-blue-900 tracking-tighter">Delivery Agents</h1>
        <p className="text-gray-500 font-bold mt-1">Admins create and look over delivery agents; Super Admin has oversight view</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {agentCards.map((card) => (
          <button
            key={card.filter}
            type="button"
            aria-pressed={statusFilter === card.filter}
            title={`Show ${card.label.toLowerCase()}`}
            onClick={() => setStatusFilter(card.filter)}
            className={`bg-white rounded-2xl p-5 shadow-md border text-left transition-all hover:-translate-y-0.5 hover:shadow-lg cursor-pointer ${statusFilter === card.filter ? 'border-yellow-500 ring-4 ring-yellow-500/20' : 'border-gray-100'}`}
          >
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{card.label}</p>
            <h4 className="text-3xl font-black text-blue-900">{card.value}</h4>
          </button>
        ))}
      </div>

      {isAdmin ? (
        <div className="bg-white rounded-[32px] shadow-xl border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-yellow-500/10 text-yellow-600 rounded-xl">
              <UserPlus className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-black text-blue-900">Create Delivery Agent</h3>
          </div>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
                required
              />
            </div>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={inputClass}
                required
              />
            </div>
            <button
              type="submit"
              disabled={creating}
              className="bg-yellow-500 text-[#071a2a] font-black px-6 py-3 rounded-2xl shadow-xl hover:bg-yellow-400 hover:-translate-y-0.5 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Truck className="w-5 h-5" />
              {creating ? 'Creating...' : 'Create Agent'}
            </button>
          </form>
          <p className="text-sm font-semibold text-gray-500 mt-4">
            A secure password is auto-generated and emailed to the agent.
          </p>
        </div>
      ) : (
        <p className="text-gray-500 font-bold">Only an Admin can create delivery agents. Super Admin can view all agents for oversight.</p>
      )}

      <div className="bg-white rounded-[32px] shadow-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Name</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Email</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Status</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-8 py-20">
                    <LoadingSpinner message="Loading agents..." />
                  </td>
                </tr>
              ) : visibleAgents.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center">
                    <p className="text-gray-400 font-bold uppercase tracking-widest text-sm">{agents.length === 0 ? 'No delivery agents yet' : 'No agents match this filter'}</p>
                  </td>
                </tr>
              ) : (
                visibleAgents.map((agent) => (
                  <tr key={agent.id} className="hover:bg-blue-50/40 transition-all">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-blue-900 rounded-xl flex items-center justify-center text-white font-black text-sm">
                          {agent.username?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                        <span className="font-black text-blue-900">{agent.username}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-sm font-bold text-gray-500">{agent.email}</td>
                    <td className="px-8 py-5">
                      {agent.active === undefined ? (
                        <span className="text-sm font-bold text-gray-400">—</span>
                      ) : (
                        <span className={`px-3 py-1 rounded-full text-xs font-black tracking-widest ${agent.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {agent.active ? 'ACTIVE' : 'INACTIVE'}
                        </span>
                      )}
                    </td>
                    <td className="px-8 py-5 text-sm font-bold text-gray-500">{formatDate(agent.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AgentsPage;
