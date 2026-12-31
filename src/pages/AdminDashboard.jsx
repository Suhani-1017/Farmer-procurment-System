import { useEffect, useState } from 'react';
import {
  Shield, Users, FileText, Wallet, CheckCircle, Clock, TrendingUp,
  Search, ArrowRight, AlertCircle,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import {
  getApplications, getFarmers, getCentres, getSchedule, advanceApplicationStatus,
} from '../data/store';

export default function AdminDashboard() {
  const [tab, setTab] = useState('applications');
  const [query, setQuery] = useState('');
  const [apps, setApps] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [centres, setCentres] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = async () => {
    try {
      const [a, f, ce, s] = await Promise.all([
        getApplications(),
        getFarmers(),
        getCentres(),
        getSchedule(),
      ]);
      setApps(a);
      setFarmers(f);
      setCentres(ce);
      setSchedule(s);
      setLoading(false);
    } catch (err) {
      setError(err.message || 'Could not load admin data');
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const advanceStatus = async (id) => {
    try {
      await advanceApplicationStatus(id);
      await refresh();
    } catch (err) {
      setError(err.message || 'Could not update status');
    }
  };

  const stats = [
    { label: 'Registered Farmers', value: farmers.length, icon: Users, color: 'bg-blue-100 text-blue-700' },
    { label: 'Applications', value: apps.length, icon: FileText, color: 'bg-kisan-100 text-kisan-700' },
    { label: 'Pending Verification', value: apps.filter((a) => a.status === 'Pending Verification' || a.status === 'Submitted').length, icon: Clock, color: 'bg-amber-100 text-amber-700' },
    { label: 'Payments Processed', value: apps.filter((a) => a.status === 'Payment Processed').length, icon: Wallet, color: 'bg-emerald-100 text-emerald-700' },
  ];

  const filteredApps = apps.filter((a) => {
    if (!query) return true;
    return `${a.id} ${a.farmerName} ${a.crop} ${a.tokenNo}`.toLowerCase().includes(query.toLowerCase());
  });

  const tabs = [
    { id: 'applications', label: 'Applications', icon: FileText },
    { id: 'farmers', label: 'Farmers', icon: Users },
    { id: 'centres', label: 'Centres', icon: TrendingUp },
  ];

  if (loading) {
    return (
      <div>
        <PageHeader title="Admin Dashboard" breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Admin' }]} />
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-gray-500 sm:px-6 lg:px-8">Loading admin data…</div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Admin Dashboard"
        subtitle="Procurement centre administrator overview and application management."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Admin' }]}
        action={<span className="inline-flex items-center gap-2 rounded-lg bg-kisan-100 px-3 py-1.5 text-sm font-semibold text-kisan-700"><Shield size={16} /> Centre Admin</span>}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {/* Stats */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="card flex items-center gap-4">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${s.color}`}><s.icon size={24} /></div>
              <div>
                <p className="text-xl font-bold text-gray-800">{s.value}</p>
                <p className="text-xs text-gray-500">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="mb-6 flex gap-2 border-b border-gray-200">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${tab === t.id ? 'border-kisan-600 text-kisan-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              <t.icon size={16} /> {t.label}
            </button>
          ))}
        </div>

        {tab === 'applications' && (
          <div>
            <div className="mb-4 flex items-center gap-3">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} className="input-field pl-9" placeholder="Search by ID, farmer name, crop or token" />
              </div>
            </div>
            <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-kisan-50 text-xs uppercase text-gray-600">
                    <tr>
                      <th className="px-4 py-3">App ID</th>
                      <th className="px-4 py-3">Farmer</th>
                      <th className="px-4 py-3">Crop</th>
                      <th className="px-4 py-3">Qty</th>
                      <th className="px-4 py-3">Centre</th>
                      <th className="px-4 py-3">Token</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredApps.map((a) => (
                      <tr key={a.id} className="hover:bg-cream-50">
                        <td className="px-4 py-3 font-mono text-xs text-gray-700">{a.id}</td>
                        <td className="px-4 py-3 font-medium text-gray-800">{a.farmerName}</td>
                        <td className="px-4 py-3 text-gray-600">{a.crop}</td>
                        <td className="px-4 py-3 text-gray-600">{a.quantity} {a.unit}</td>
                        <td className="px-4 py-3 text-gray-600">{a.centre}</td>
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-kisan-700">{a.tokenNo}</td>
                        <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                        <td className="px-4 py-3">
                          {a.status === 'Payment Processed' ? (
                            <span className="inline-flex items-center gap-1 text-xs text-kisan-700"><CheckCircle size={14} /> Done</span>
                          ) : (
                            <button onClick={() => advanceStatus(a.id)} className="inline-flex items-center gap-1 rounded-md bg-kisan-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-kisan-700">
                              Advance <ArrowRight size={12} />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === 'farmers' && (
          <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-kisan-50 text-xs uppercase text-gray-600">
                  <tr>
                    <th className="px-4 py-3">Farmer ID</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Mobile</th>
                    <th className="px-4 py-3">Village</th>
                    <th className="px-4 py-3">District</th>
                    <th className="px-4 py-3">Land (acres)</th>
                    <th className="px-4 py-3">Applications</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {farmers.map((f) => {
                    const count = apps.filter((a) => a.farmerId === f.id).length;
                    return (
                      <tr key={f.id} className="hover:bg-cream-50">
                        <td className="px-4 py-3 font-mono text-xs text-gray-700">{f.id}</td>
                        <td className="px-4 py-3 font-medium text-gray-800">{f.name}</td>
                        <td className="px-4 py-3 text-gray-600">+91 {f.mobile}</td>
                        <td className="px-4 py-3 text-gray-600">{f.village}</td>
                        <td className="px-4 py-3 text-gray-600">{f.district}, {f.state}</td>
                        <td className="px-4 py-3 text-gray-600">{f.landHolding}</td>
                        <td className="px-4 py-3"><span className="rounded-full bg-kisan-100 px-2 py-0.5 text-xs font-semibold text-kisan-700">{count}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'centres' && (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {centres.map((c) => {
              const sch = schedule.filter((s) => s.centreId === c.id);
              const totalBooked = sch.reduce((acc, s) => acc + s.booked, 0);
              const totalSlots = sch.reduce((acc, s) => acc + s.slots, 0);
              const pct = totalSlots ? Math.round((totalBooked / totalSlots) * 100) : 0;
              return (
                <div key={c.id} className="card">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-gray-800">{c.name}</p>
                      <p className="text-xs text-gray-500">{c.district}, {c.state}</p>
                    </div>
                    <span className="rounded-full bg-kisan-100 px-2 py-0.5 text-xs font-semibold text-kisan-700">Capacity {c.capacity}</span>
                  </div>
                  <div className="mt-4">
                    <div className="flex justify-between text-xs text-gray-500"><span>Utilisation</span><span>{pct}%</span></div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-gray-100"><div className="h-full bg-kisan-500" style={{ width: `${pct}%` }} /></div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-lg bg-gray-50 p-2.5"><p className="text-xs text-gray-500">Slots</p><p className="font-semibold text-gray-800">{totalSlots}</p></div>
                    <div className="rounded-lg bg-gray-50 p-2.5"><p className="text-xs text-gray-500">Booked</p><p className="font-semibold text-gray-800">{totalBooked}</p></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
