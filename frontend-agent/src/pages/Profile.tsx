import React, { useEffect, useState } from 'react';
import { Save, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { profileService } from '../services/api';
import type { UserProfile } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const Profile: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [form, setForm] = useState({ username: '', phone: '', street: '', city: '', state: '', zipCode: '' });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await profileService.getProfile();
        setProfile(data);
        setForm({
          username: data.username || '',
          phone: data.phone || '',
          street: data.street || '',
          city: data.city || '',
          state: data.state || '',
          zipCode: data.zipCode || '',
        });
      } catch {
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]));
      const updated = await profileService.updateProfile(payload);
      setProfile(updated);
      setForm({ username: updated.username || '', phone: updated.phone || '', street: updated.street || '', city: updated.city || '', state: updated.state || '', zipCode: updated.zipCode || '' });
      toast.success('Profile updated');
    } catch (err) {
      const error = err as { response?: { status?: number; data?: { message?: string; data?: Record<string, string> } } };
      const msg = error.response?.data?.message || error.response?.data?.data?.username || error.response?.data?.data?.phone || error.response?.data?.data?.zipCode;
      toast.error(msg ? `Failed to update profile: ${msg}` : `Failed to update profile${error.response?.status ? ` (HTTP ${error.response.status})` : ''}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <LoadingSpinner message="Loading profile..." />
      </div>
    );
  }

  const inputClass =
    'w-full px-6 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-yellow-500 focus:bg-white outline-none transition-all font-bold text-[#071a2a]';
  const labelClass = 'block text-xs font-black text-gray-400 mb-2 uppercase tracking-widest';

  return (
    <div className="min-h-screen bg-white py-12 text-secondary-900">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-yellow-500 font-bold mb-4 uppercase tracking-widest text-sm">
          <User className="w-4 h-4" /> Delivery Agent
        </div>
        <h1 className="text-5xl font-black text-secondary-900 mb-4">My Profile</h1>
        {profile && (
          <p className="text-gray-500 font-medium mb-10">
            {profile.email} · <span className="font-black text-yellow-600">DELIVERY AGENT</span>
          </p>
        )}
        <form onSubmit={handleSave} className="space-y-6 bg-white rounded-[40px] border border-gray-100 shadow-sm p-8">
          <div>
            <label className={labelClass}>Name</label>
            <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Street</label>
            <input value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} className={inputClass} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <label className={labelClass}>City</label>
              <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>State</label>
              <input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>PIN Code</label>
              <input value={form.zipCode} onChange={(e) => setForm({ ...form, zipCode: e.target.value })} className={inputClass} />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-yellow-500 hover:bg-yellow-400 text-[#071a2a] font-black py-4 rounded-2xl shadow-xl transition-all disabled:opacity-50 flex items-center justify-center gap-3"
          >
            <Save className="w-5 h-5" /> {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
