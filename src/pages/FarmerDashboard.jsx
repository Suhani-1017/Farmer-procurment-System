import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText, CalendarCheck, Search, Plus,
  MapPin, LandPlot, User, Phone, ArrowRight, Receipt, LogOut, Info, AlertCircle,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import {
  getLoggedInFarmer, getApplicationsByFarmer, clearSession,
} from '../data/store';

export default function FarmerDashboard() {
  const navigate = useNavigate();
  const [farmer, setFarmer] = useState(null);
  const [apps, setApps] = useState([]);
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const f = await getLoggedInFarmer();
        if (!active) return;
        setFarmer(f);
        if (f) {
          const list = await getApplicationsByFarmer(f.id);
          if (active) setApps(list);
        }
        if (active) setChecked(true);
      } catch (err) {
        if (active) {
          setError(err.message || 'Could not load your dashboard');
          setChecked(true);
        }
      }
    })();
    return () => { active = false; };
  }, []);

  const handleLogout = () => {
    clearSession();
    navigate('/');
  };

  if (!checked) return null;

  if (!farmer) {
    return (
      <div>
        <PageHeader title="Farmer Dashboard" breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Dashboard' }]} />
        <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
          <div className="card text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700"><Info size={28} /></div>
            <h2 className="text-lg font-bold text-gray-800">Please login to view your dashboard</h2>
            <p className="mt-2 text-sm text-gray-600">You need a farmer account to submit crops and track applications.</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link to="/login" className="btn-primary">Login Now</Link>
              <Link to="/register" className="btn-secondary">Register as Farmer</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const stats = [
    { label: 'Total Applications', value: apps.length, icon: FileText, color: 'bg-blue-100 text-blue-700' },
    { label: 'Pending', value: apps.filter((a) => a.status.includes('Pending') || a.status === 'Submitted').length, icon: CalendarCheck, color: 'bg-amber-100 text-amber-700' },
    { label: 'Completed', value: apps.filter((a) => a.status === 'Payment Processed').length, icon: Receipt, color: 'bg-kisan-100 text-kisan-700' },
  ];

  return (
    <div>
      <PageHeader
        title={`Welcome, ${farmer.name}`}
        subtitle="Your procurement applications and quick actions."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Dashboard' }]}
        action={
          <div className="flex items-center gap-2">
            <Link to="/submit-crop" className="btn-primary"><Plus size={18} /> Submit New Crop</Link>
            <button onClick={handleLogout} className="btn-outline"><LogOut size={16} /> Logout</button>
          </div>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {/* Farmer card */}
        <div className="card mb-8 bg-gradient-to-br from-kisan-50 to-cream-100">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-kisan-600 text-white"><User size={28} /></div>
              <div>
                <h2 className="text-lg font-bold text-gray-800">{farmer.name}</h2>
                <p className="text-sm text-gray-600">Farmer ID: <span className="font-semibold text-kisan-700">{farmer.id}</span></p>
                <div className="mt-1 flex flex-wrap gap-3 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><Phone size={12} /> +91 {farmer.mobile}</span>
                  <span className="flex items-center gap-1"><MapPin size={12} /> {farmer.village}, {farmer.district}</span>
                  <span className="flex items-center gap-1"><LandPlot size={12} /> {farmer.landHolding} acres</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="card flex items-center gap-4">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${s.color}`}><s.icon size={24} /></div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{s.value}</p>
                <p className="text-xs text-gray-500">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { to: '/submit-crop', icon: Plus, label: 'Submit Crop Details' },
            { to: '/schedule', icon: CalendarCheck, label: 'View Schedule' },
            { to: '/track', icon: Search, label: 'Track Application' },
            { to: '/register', icon: User, label: 'Update Profile' },
          ].map((a) => (
            <Link key={a.to} to={a.to} className="card group flex items-center gap-3 !py-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-kisan-100 text-kisan-700 group-hover:bg-kisan-600 group-hover:text-white"><a.icon size={20} /></div>
              <span className="text-sm font-semibold text-gray-700">{a.label}</span>
              <ArrowRight size={16} className="ml-auto text-gray-400 transition-transform group-hover:translate-x-1" />
            </Link>
          ))}
        </div>

        {/* Applications */}
        <div>
          <h2 className="mb-4 text-lg font-bold text-gray-800">My Applications</h2>
          {apps.length === 0 ? (
            <div className="card text-center">
              <p className="text-sm text-gray-600">You have not submitted any crop details yet.</p>
              <Link to="/submit-crop" className="btn-primary mt-4"><Plus size={18} /> Submit First Crop</Link>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-kisan-50 text-xs uppercase text-gray-600">
                    <tr>
                      <th className="px-4 py-3">App ID</th>
                      <th className="px-4 py-3">Crop</th>
                      <th className="px-4 py-3">Quantity</th>
                      <th className="px-4 py-3">Centre</th>
                      <th className="px-4 py-3">Token</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {apps.map((a) => (
                      <tr key={a.id} className="hover:bg-cream-50">
                        <td className="px-4 py-3 font-mono text-xs text-gray-700">{a.id}</td>
                        <td className="px-4 py-3 font-medium text-gray-800">{a.crop}</td>
                        <td className="px-4 py-3 text-gray-600">{a.quantity} {a.unit}</td>
                        <td className="px-4 py-3 text-gray-600">{a.centre}</td>
                        <td className="px-4 py-3"><span className="font-mono text-xs font-semibold text-kisan-700">{a.tokenNo}</span></td>
                        <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                        <td className="px-4 py-3"><Link to="/track" state={{ query: a.id }} className="font-medium text-kisan-700 hover:underline">Track</Link></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
