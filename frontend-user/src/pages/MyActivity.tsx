import React, { useEffect, useState } from 'react';
import { Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { activityService } from '../services/api';
import type { ActivityItem } from '../services/api';
import { formatDateTime } from '../utils/dateFormat';
import LoadingSpinner from '../components/LoadingSpinner';

const updateLabel = (action: string): string => {
  switch (action) {
    case 'SHIPMENT_CREATED':
      return 'Shipment booked';
    case 'DELIVERED':
      return 'Delivered';
    case 'STATUS_CHANGED':
      return 'Status update';
    default:
      return 'Shipment update';
  }
};

const MyActivity: React.FC = () => {
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const visibleItems = items.filter((item) => filter === 'ALL' || item.action === filter);
  const statCards = [
    { label: 'All Updates', filter: 'ALL', value: items.length },
    { label: 'Booked', filter: 'SHIPMENT_CREATED', value: items.filter((i) => i.action === 'SHIPMENT_CREATED').length },
    { label: 'Status Updates', filter: 'STATUS_CHANGED', value: items.filter((i) => i.action === 'STATUS_CHANGED').length },
    { label: 'Delivered', filter: 'DELIVERED', value: items.filter((i) => i.action === 'DELIVERED').length },
  ];

  useEffect(() => {
    const fetchActivity = async () => {
      try {
        setLoading(true);
        setItems(await activityService.getMyActivity());
      } catch (err) {
        console.error('My activity fetch error:', err);
        toast.error('Failed to fetch your shipment updates.');
      } finally {
        setLoading(false);
      }
    };
    fetchActivity();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <LoadingSpinner message="Loading your shipment updates..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-12 text-secondary-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-yellow-500 font-bold mb-4 uppercase tracking-widest text-sm">
          <Activity className="w-4 h-4" />
          Your Shipments
        </div>
        <h1 className="text-5xl font-black text-secondary-900 mb-4">My Activity</h1>
        <p className="text-gray-500 mb-10">Updates for your shipments only.</p>

        {items.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {statCards.map((card) => (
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
            <h2 className="text-2xl font-bold text-secondary-900 mb-2">No shipment updates yet</h2>
            <p className="text-gray-500">When you book a shipment, its updates will show up here.</p>
          </div>
        ) : (
          <div className="bg-white rounded-[40px] shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              {visibleItems.length === 0 ? (
                <p className="p-16 text-center text-gray-500 font-bold">No updates in this view.</p>
              ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 border-b border-gray-100">
                    <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">When</th>
                    <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Update</th>
                    <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Tracking Number</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {visibleItems.map((item) => (
                    <tr key={item.id} className="hover:bg-yellow-50/40 transition-all">
                      <td className="px-8 py-5 text-sm font-bold text-gray-500 whitespace-nowrap">
                        {formatDateTime(item.createdAt)}
                      </td>
                      <td className="px-8 py-5">
                        <span className="px-3 py-1 rounded-full text-xs font-black tracking-widest bg-yellow-500/10 text-yellow-600 border border-yellow-500/30">
                          {updateLabel(item.action)}
                        </span>
                        <p className="mt-2 text-sm font-bold text-gray-500">{item.message}</p>
                      </td>
                      <td className="px-8 py-5 text-sm font-bold text-gray-500">
                        {item.trackingNumber ? (
                          <Link to={`/track/${item.trackingNumber}`} className="text-[#071a2a] font-black hover:text-yellow-600">
                            {item.trackingNumber}
                          </Link>
                        ) : '—'}
                      </td>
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
