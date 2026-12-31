import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, LayoutDashboard, Plus } from 'lucide-react';
import { deliveryService } from '../services/api';
import type { Delivery } from '../services/api';
import ShipmentList from '../components/Dashboard/ShipmentList';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const Dashboard: React.FC = () => {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'delivered'>('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setDeliveries(await deliveryService.getMyDeliveries());
      } catch (err) {
        const error = err as { response?: { status?: number } };
        if (error.response?.status === 503) {
          toast.error('Services are currently syncing. Please wait a moment and try again.');
        } else {
          toast.error('Failed to fetch your shipments.');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const visibleDeliveries = deliveries.filter((d) =>
    filter === 'all' ? true : filter === 'delivered' ? d.status === 'DELIVERED' : d.status !== 'DELIVERED',
  );
  const statCards = [
    { label: 'All Shipments', value: deliveries.length, filter: 'all' as const },
    { label: 'Active', value: deliveries.filter((d) => d.status !== 'DELIVERED').length, filter: 'active' as const },
    { label: 'Delivered', value: deliveries.filter((d) => d.status === 'DELIVERED').length, filter: 'delivered' as const },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <LoadingSpinner message="Finding your boxes..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-12 text-secondary-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 text-yellow-500 font-bold mb-4 uppercase tracking-widest text-sm">
              <LayoutDashboard className="w-4 h-4" /> Customer Command Center
            </div>
            <h1 className="text-5xl font-black text-secondary-900 mb-6">Shipment Dashboard</h1>
            <div className="flex bg-gray-50 p-1.5 rounded-2xl border border-gray-100 w-fit">
              {(
                [
                  ['all', 'All Shipments'],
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
              to="/create-shipment"
              className="flex items-center justify-center gap-3 bg-[#071a2a] text-white py-5 rounded-2xl font-black hover:bg-yellow-500 hover:text-[#071a2a] transition-all shadow-xl text-lg"
            >
              <Plus className="w-6 h-6" /> Book New Delivery
            </Link>
          </div>
        </div>
        <ShipmentList deliveries={visibleDeliveries} />
        <div className="mt-20 pt-10 border-t border-gray-100 text-center">
          <Link
            to="/#tracking-section"
            onClick={() => window.scrollTo(0, 0)}
            className="inline-flex items-center gap-2 text-gray-500 font-bold hover:text-yellow-500 transition-colors text-lg"
          >
            Need to track another package? <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
