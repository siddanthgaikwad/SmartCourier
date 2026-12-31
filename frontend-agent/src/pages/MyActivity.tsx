import React, { useEffect, useState } from 'react';
import { Activity } from 'lucide-react';
import toast from 'react-hot-toast';
import { activityService } from '../services/api';
import type { ActivityItem } from '../services/api';
import { formatDateTime } from '../utils/auth';
import LoadingSpinner from '../components/LoadingSpinner';

const MyActivity: React.FC = () => {
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const visibleItems = items.filter((item) => filter === 'ALL' || item.action === filter);
  const actionCards = [
    { label: 'All Activity', filter: 'ALL', value: items.length },
    ...Array.from(new Set(items.map((i) => i.action))).slice(0, 3).map((action) => ({
      label: action.replace(/_/g, ' '),
      filter: action,
      value: items.filter((i) => i.action === action).length,
    })),
  ];

  useEffect(() => {
    const fetchActivity = async () => {
      try {
        setLoading(true);
        setItems(await activityService.getMyActivity());
      } catch {
        toast.error('Failed to fetch your activity.');
      } finally {
        setLoading(false);
      }
    };
    fetchActivity();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <LoadingSpinner message="Loading your activity..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-12 text-secondary-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-yellow-500 font-bold mb-4 uppercase tracking-widest text-sm">
          <Activity className="w-4 h-4" /> Delivery Agent
        </div>
        <h1 className="text-5xl font-black text-secondary-900 mb-10">My Activity</h1>
        {items.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {actionCards.map((card) => (
              <button
                key={card.filter}
                type="button"
                aria-pressed={filter === card.filter}
                title={`Show ${card.label.toLowerCase()}`}
                onClick={() => setFilter(card.filter)}
                className={`bg-white rounded-2xl p-5 shadow-sm border text-left transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer ${filter === card.filter ? 'border-yellow-500 ring-4 ring-yellow-500/20' : 'border-gray-100'}`}
              >
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{card.label}</p>
                <h4 className="text-3xl font-black text-secondary-900">{card.value}</h4>
              </button>
            ))}
          </div>
        )}
        {items.length === 0 ? (
          <div className="bg-white rounded-3xl p-20 text-center shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-secondary-900 mb-2">No activity yet</h2>
            <p className="text-gray-500">Status updates you make will show up here.</p>
          </div>
        ) : (
          <div className="bg-white rounded-[40px] shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              {visibleItems.length === 0 ? (
                <p className="p-16 text-center text-gray-500 font-bold">No activity in this view.</p>
              ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 border-b border-gray-100">
                    <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">When</th>
                    <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Action</th>
                    <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Entity</th>
                    <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {visibleItems.map((item) => (
                    <tr key={item.id} className="hover:bg-yellow-50/40 transition-all">
                      <td className="px-8 py-5 text-sm font-bold text-gray-500 whitespace-nowrap">{formatDateTime(item.createdAt)}</td>
                      <td className="px-8 py-5">
                        <span className="px-3 py-1 rounded-full text-xs font-black tracking-widest bg-yellow-500/10 text-yellow-600 border border-yellow-500/30">
                          {item.action}
                        </span>
                      </td>
                      <td className="px-8 py-5 text-sm font-bold text-gray-500">
                        {item.entityType}
                        {item.entityId !== undefined && item.entityId !== null && item.entityId !== '' ? ` #${item.entityId}` : ''}
                      </td>
                      <td className="px-8 py-5 text-sm font-bold text-gray-500">{item.details || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyActivity;
