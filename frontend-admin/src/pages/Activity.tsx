import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import { formatDateTime } from '../utils/dateFormat';
import LoadingSpinner from '../components/LoadingSpinner';

export interface ActivityItem {
  id: number | string;
  actorEmail: string;
  actorRole: string;
  actorLabel?: string;
  action: string;
  entityType: string;
  entityId: string | number;
  entityLabel?: string;
  details: string;
  createdAt: string;
}

// Role labels arrive as e.g. "Admin ID-1" / "Delivery Agent ID-1" /
// "Customer ID-1" / "Super Admin" (no ID). Render role on the first line
// and the ID on the line below; labels without an ID stay single-line.
const RoleLabel = ({ label, className = '' }: { label?: string; className?: string }) => {
  const match = label?.match(/^(.*) (ID-\d+)$/);
  if (!match) {
    return <span className={`block ${className}`}>{label}</span>;
  }
  return (
    <span className={`block ${className}`}>
      <span className="block">{match[1]}</span>
      <span className="block">{match[2]}</span>
    </span>
  );
};

const ActivityPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') ?? '');
  const [actionFilter, setActionFilter] = useState(searchParams.get('action') ?? 'ALL');

  useEffect(() => {
    const fetchActivity = async () => {
      setLoading(true);
      try {
        const res = await api.get('/auth/admin/activity');
        const data = res.data?.data ?? res.data;
        setItems(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        toast.error('Failed to fetch activity');
      } finally {
        setLoading(false);
      }
    };
    fetchActivity();
  }, []);

  const actionCards = [
    { label: 'All Activity', filter: 'ALL', value: items.length },
    { label: 'Shipments Booked', filter: 'SHIPMENT_CREATED', value: items.filter((i) => i.action === 'SHIPMENT_CREATED').length },
    { label: 'Assigned', filter: 'DELIVERY_ASSIGNED', value: items.filter((i) => i.action === 'DELIVERY_ASSIGNED').length },
    { label: 'Delivered', filter: 'DELIVERED', value: items.filter((i) => i.action === 'DELIVERED').length },
    { label: 'Logins', filter: 'LOGIN', value: items.filter((i) => i.action === 'LOGIN').length },
  ];

  const filtered = items.filter((item) => {
    if (actionFilter !== 'ALL' && item.action !== actionFilter) return false;
    const q = searchTerm.toLowerCase();
    return (
      !q ||
      item.actorEmail?.toLowerCase().includes(q) ||
      item.actorLabel?.toLowerCase().includes(q) ||
      item.entityLabel?.toLowerCase().includes(q) ||
      item.action?.toLowerCase().includes(q) ||
      item.entityType?.toLowerCase().includes(q) ||
      String(item.entityId ?? '').toLowerCase().includes(q) ||
      item.details?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-4xl font-black text-blue-900 tracking-tighter">Activity</h1>
        <p className="text-gray-500 font-bold mt-1">Recent actions across the system</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {actionCards.map((card) => (
          <button
            key={card.filter}
            type="button"
            aria-pressed={actionFilter === card.filter}
            title={`Show ${card.label.toLowerCase()}`}
            onClick={() => setActionFilter(card.filter)}
            className={`bg-white rounded-2xl p-5 shadow-md border text-left transition-all hover:-translate-y-0.5 hover:shadow-lg cursor-pointer ${actionFilter === card.filter ? 'border-yellow-500 ring-4 ring-yellow-500/20' : 'border-gray-100'}`}
          >
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{card.label}</p>
            <h4 className="text-3xl font-black text-blue-900">{card.value}</h4>
          </button>
        ))}
      </div>

      <div className="bg-white rounded-[32px] shadow-xl border border-gray-100 p-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by actor, action, entity or details..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl py-3 pl-12 pr-4 font-bold text-blue-900 focus:bg-white focus:border-yellow-500 focus:ring-4 focus:ring-yellow-500/10 outline-none transition-all"
          />
        </div>
      </div>

      <div className="bg-white rounded-[32px] shadow-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">When</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Actor</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Action</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Entity</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-8 py-20">
                    <LoadingSpinner message="Loading activity..." />
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center">
                    <p className="text-gray-400 font-bold uppercase tracking-widest text-sm">No activity found</p>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-blue-50/40 transition-all">
                    <td className="px-8 py-5 text-sm font-bold text-gray-500 whitespace-nowrap">
                      {formatDateTime(item.createdAt)}
                    </td>
                    <td className="px-8 py-5">
                      <p className="font-black text-blue-900 text-sm">{item.actorEmail}</p>
                      <RoleLabel
                        label={item.actorLabel || item.actorRole}
                        className="text-[10px] font-black text-gray-400 uppercase tracking-widest"
                      />
                    </td>
                    <td className="px-8 py-5">
                      <span className="px-3 py-1 rounded-full text-xs font-black tracking-widest bg-yellow-500/10 text-yellow-600 border border-yellow-500/30">
                        {item.action}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-sm font-bold text-gray-500">
                      {(item.entityType === 'DELIVERY' || item.entityType === 'SHIPMENT') && item.entityId ? (
                        <button
                          type="button"
                          title="Open tracking details"
                          onClick={() => navigate(`/tracking/${item.entityId}`)}
                          className="text-left text-blue-600 hover:text-yellow-600 font-black cursor-pointer"
                        >
                          #{item.entityId}
                        </button>
                      ) : null}
                      <RoleLabel
                        label={
                          item.entityLabel ||
                          `${item.entityType ?? ''}${
                            item.entityId !== undefined && item.entityId !== null && item.entityId !== ''
                              ? ` #${item.entityId}`
                              : ''
                          }`
                        }
                      />
                    </td>
                    <td className="px-8 py-5 text-sm font-bold text-gray-500">{item.details || '—'}</td>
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

export default ActivityPage;
