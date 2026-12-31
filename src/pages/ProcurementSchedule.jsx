import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, MapPin, Clock, Users, Wheat, Filter, Search, AlertCircle } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { getCrops, getSchedule, getCentres } from '../data/store';

export default function ProcurementSchedule() {
  const [crops, setCrops] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [centres, setCentres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [cropFilter, setCropFilter] = useState('All');
  const [centreFilter, setCentreFilter] = useState('All');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([getCrops(), getSchedule(), getCentres()])
      .then(([c, s, ce]) => {
        if (!active) return;
        setCrops(c);
        setSchedule(s);
        setCentres(ce);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Could not load schedule');
        setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const cropNames = ['All', ...crops.map((c) => c.name)];
  const centreNames = ['All', ...centres.map((c) => c.name)];

  const filtered = schedule.filter((s) => {
    if (cropFilter !== 'All' && s.crop !== cropFilter) return false;
    if (centreFilter !== 'All' && s.centre !== centreFilter) return false;
    if (query && !(`${s.crop} ${s.centre}`.toLowerCase().includes(query.toLowerCase()))) return false;
    return true;
  });

  if (loading) {
    return (
      <div>
        <PageHeader title="Procurement Schedule" breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Schedule' }]} />
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-gray-500 sm:px-6 lg:px-8">Loading schedule…</div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <PageHeader title="Procurement Schedule" breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Schedule' }]} />
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={16} /> {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Procurement Schedule"
        subtitle="Upcoming crop procurement dates, centres and available slots."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Schedule' }]}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* MSP summary */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {crops.slice(0, 4).map((c) => (
            <div key={c.id} className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">{c.season} Season</p>
                  <p className="font-semibold text-gray-800">{c.name}</p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-kisan-100 text-kisan-700"><Wheat size={20} /></div>
              </div>
              <p className="mt-3 text-xl font-bold text-kisan-700">₹{c.minPrice.toLocaleString('en-IN')}<span className="text-xs font-normal text-gray-500">/{c.unit}</span></p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="card mb-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-700"><Filter size={16} /> Filter Schedule</div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div>
              <label className="label-text">Crop</label>
              <select value={cropFilter} onChange={(e) => setCropFilter(e.target.value)} className="input-field">
                {cropNames.map((n) => <option key={n}>{n}</option>)}
              </select>
            </div>
            <div>
              <label className="label-text">Procurement Centre</label>
              <select value={centreFilter} onChange={(e) => setCentreFilter(e.target.value)} className="input-field">
                {centreNames.map((n) => <option key={n}>{n}</option>)}
              </select>
            </div>
            <div>
              <label className="label-text">Search</label>
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} className="input-field pl-9" placeholder="Search crop or centre" />
              </div>
            </div>
          </div>
        </div>

        {/* Schedule cards */}
        {filtered.length === 0 ? (
          <div className="card text-center text-gray-600">No procurement slots match your filters.</div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((s) => {
              const left = s.slots - s.booked;
              const pct = Math.round((s.booked / s.slots) * 100);
              const full = left === 0;
              return (
                <div key={s.id} className="card flex flex-col">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-kisan-100 text-kisan-700"><Wheat size={20} /></div>
                      <div>
                        <p className="font-semibold text-gray-800">{s.crop}</p>
                        <p className="text-xs text-gray-500">Schedule #{s.id}</p>
                      </div>
                    </div>
                    {full ? (
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">Fully Booked</span>
                    ) : left < 20 ? (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">Filling Fast</span>
                    ) : (
                      <span className="rounded-full bg-kisan-100 px-2 py-0.5 text-xs font-semibold text-kisan-700">Open</span>
                    )}
                  </div>

                  <div className="mt-4 space-y-2 text-sm text-gray-600">
                    <p className="flex items-center gap-2"><MapPin size={15} className="text-gray-400" /> {s.centre}</p>
                    <p className="flex items-center gap-2"><CalendarCheck size={15} className="text-gray-400" /> {s.date}</p>
                    <p className="flex items-center gap-2"><Clock size={15} className="text-gray-400" /> {s.window}</p>
                    <p className="flex items-center gap-2"><Users size={15} className="text-gray-400" /> {s.booked}/{s.slots} slots booked</p>
                  </div>

                  <div className="mt-4">
                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div className={`h-full ${full ? 'bg-red-400' : pct > 70 ? 'bg-amber-400' : 'bg-kisan-500'}`} style={{ width: `${pct}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-gray-500">{left} slots remaining</p>
                  </div>

                  <Link to="/submit-crop" className={`mt-4 ${full ? 'pointer-events-none opacity-50' : ''}`}>
                    <span className={`btn-${full ? 'outline' : 'primary'} w-full`}>{full ? 'No Slots Available' : 'Book This Slot'}</span>
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
