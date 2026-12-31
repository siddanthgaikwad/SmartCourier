import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, LayoutDashboard, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import { deliveryService } from '../services/api';
import type { Delivery } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const agentStatusOptions = [
  'BOOKED',
  'PICKED_UP',
  'IN_TRANSIT',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'DELAYED',
  'FAILED',
  'RETURNED',
];

const Dashboard: React.FC = () => {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'delivered'>('all');
  const [selectedStatus, setSelectedStatus] = useState<Record<string, string>>({});
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setDeliveries(await deliveryService.getAgentDeliveries());
      } catch (err) {
        const error = err as { response?: { status?: number } };
        if (error.response?.status === 503) {
          toast.error('Services are currently syncing. Please wait a moment and try again.');
        } else {
          toast.error('Failed to fetch your assigned deliveries.');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleStatusUpdate = async (delivery: Delivery) => {
    const status = selectedStatus[delivery.trackingNumber] || delivery.status;
    if (status === delivery.status) {
      toast.error('Select a different status first');
      return;
    }
    setUpdating(delivery.trackingNumber);
    try {
      await deliveryService.updateDeliveryStatus(delivery.trackingNumber, status);
      setDeliveries((prev) =>
        prev.map((d) => (d.trackingNumber === delivery.trackingNumber ? { ...d, status } : d)),
      );
      toast.success(`Status updated to ${status.replace(/_/g, ' ')}`);
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Failed to update status.');
    } finally {
      setUpdating(null);
    }
  };

  const visibleDeliveries = deliveries.filter((d) =>
    filter === 'all' ? true : filter === 'delivered' ? d.status === 'DELIVERED' : d.status !== 'DELIVERED',
  );
  const statCards = [
    { label: 'All Assigned', value: deliveries.length, filter: 'all' as const },
    { label: 'Active', value: deliveries.filter((d) => d.status !== 'DELIVERED').length, filter: 'active' as const },
    { label: 'Delivered', value: deliveries.filter((d) => d.status === 'DELIVERED').length, filter: 'delivered' as const },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <LoadingSpinner message="Finding your deliveries..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-12 text-secondary-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 text-yellow-500 font-bold mb-4 uppercase tracking-widest text-sm">
              <LayoutDashboard className="w-4 h-4" /> Delivery Agent
            </div>
            <h1 className="text-5xl font-black text-secondary-900 mb-6">Assigned Deliveries</h1>
            <div className="flex bg-gray-50 p-1.5 rounded-2xl border border-gray-100 w-fit">
              {(
                [
                  ['all', 'All Assigned'],
                  ['active', 'Active Only'],
                  ['delivered', 'Delivered'],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => setFilter(value)}
                  className={`px-6 sm:px-8 py-3 rounded-xl font-bold transition-all ${filter === value ? 'bg-yellow-500 text-[#071a2a] shadow-lg' : 'text-gray-400 hover:text-secondary-900'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="bg-gray-50 border border-gray-100 p-8 rounded-[40px] flex flex-col justify-between">
            <div className="grid grid-cols-3 gap-3 mb-6">
              {statCards.map((card) => (
                <button
                  key={card.filter}
                  type="button"
                  aria-pressed={filter === card.filter}
                  title={`Show ${card.label.toLowerCase()}`}
                  onClick={() => setFilter(card.filter)}
                  className={`bg-white rounded-2xl p-4 text-left border transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer ${filter === card.filter ? 'border-yellow-500 ring-4 ring-yellow-500/20' : 'border-gray-100'}`}
                >
                  <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mb-1">{card.label}</p>
                  <h2 className="text-3xl font-black text-secondary-900">{card.value}</h2>
                </button>
              ))}
            </div>
            <Link
              to="/my-activity"
              className="flex items-center justify-center gap-3 bg-[#071a2a] text-white py-5 rounded-2xl font-black hover:bg-yellow-500 hover:text-[#071a2a] transition-all shadow-xl text-lg"
            >
              <Activity className="w-6 h-6" /> My Activity
            </Link>
          </div>
        </div>

        {visibleDeliveries.length === 0 ? (
          <div className="bg-white rounded-3xl p-20 text-center shadow-sm border border-gray-100">
            <div className="w-20 h-20 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-gray-400">
              <Truck className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-bold text-secondary-900 mb-2">{deliveries.length === 0 ? 'No assigned deliveries' : 'No deliveries in this view'}</h2>
            <p className="text-gray-500">{deliveries.length === 0 ? 'Deliveries assigned to you by your Admin will show up here.' : 'Try another filter above.'}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {visibleDeliveries.map((delivery) => (
              <div
                key={delivery.id}
                className="bg-white rounded-[40px] p-8 border border-gray-100 hover:border-yellow-500/30 transition-all shadow-sm hover:shadow-xl"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="p-4 bg-yellow-500 rounded-2xl text-[#071a2a] shadow-lg">
                    <Truck className="w-6 h-6" />
                  </div>
                  <span className="px-4 py-2 rounded-full text-xs font-black border uppercase tracking-widest bg-yellow-50 text-yellow-600 border-yellow-100">
                    {delivery.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em] mb-2">Tracking ID</p>
                <p className="text-2xl font-black text-secondary-900 mb-6">{delivery.trackingNumber}</p>
                <div className="space-y-4 mb-8">
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Pickup From</p>
                    <p className="text-sm font-bold text-secondary-900">{delivery.senderName}</p>
                    <p className="text-sm text-gray-600 font-medium">{[delivery.senderAddress?.street, delivery.senderAddress?.city, delivery.senderAddress?.state, delivery.senderAddress?.zipCode].filter(Boolean).join(', ')}</p>
                    {delivery.senderPhone && <p className="text-sm text-gray-600 font-medium">{delivery.senderPhone}</p>}
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Deliver To</p>
                    <p className="text-sm font-bold text-secondary-900">{delivery.receiverName}</p>
                    <p className="text-sm text-gray-600 font-medium">{[delivery.receiverAddress?.street, delivery.receiverAddress?.city, delivery.receiverAddress?.state, delivery.receiverAddress?.zipCode].filter(Boolean).join(', ')}</p>
                    {delivery.receiverPhone && <p className="text-sm text-gray-600 font-medium">{delivery.receiverPhone}</p>}
                  </div>
                  {delivery.packageDetails?.description && (
                    <div>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Package</p>
                      <p className="text-sm font-bold text-secondary-900">
                        {delivery.packageDetails.description}
                        {delivery.packageDetails.weight ? ` (${delivery.packageDetails.weight} kg)` : ''}
                      </p>
                    </div>
                  )}
                </div>
                <label className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em] block mb-2">
                  Update Status
                </label>
                <div className="flex items-center gap-2">
                  <select
                    aria-label={`New status for ${delivery.trackingNumber}`}
                    value={selectedStatus[delivery.trackingNumber] || delivery.status}
                    onChange={(e) =>
                      setSelectedStatus((prev) => ({ ...prev, [delivery.trackingNumber]: e.target.value }))
                    }
                    className="flex-1 bg-gray-50 border-2 border-gray-100 rounded-xl py-3 px-3 text-xs font-black text-secondary-900 focus:bg-white focus:border-yellow-500 outline-none cursor-pointer"
                  >
                    {agentStatusOptions.map((status) => (
                      <option key={status} value={status}>
                        {status.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleStatusUpdate(delivery)}
                    disabled={updating === delivery.trackingNumber}
                    className="bg-[#071a2a] text-white font-black text-xs px-5 py-3.5 rounded-xl hover:bg-yellow-500 hover:text-[#071a2a] transition-all disabled:opacity-50 whitespace-nowrap"
                  >
                    {updating === delivery.trackingNumber ? 'Updating...' : 'Update'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
