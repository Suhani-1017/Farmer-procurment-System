import { useState, useEffect } from 'react';
import { Search, Receipt, MapPin, Calendar, Clock, Wheat, Scale, Wallet, AlertCircle, ArrowRight, Loader } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import StatusTracker from '../components/StatusTracker';
import { getApplicationById } from '../data/store';

export default function TrackApplication() {
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');
  const [searching, setSearching] = useState(false);

  const runSearch = async (q) => {
    const term = (q ?? query).trim();
    setSearched(true);
    setError('');
    setResult(null);
    if (!term) { setError('Enter an Application ID or Token Number'); return; }
    setSearching(true);
    try {
      const found = await getApplicationById(term);
      if (!found) { setError(`No application found for "${term}". Check the ID and try again.`); return; }
      setResult(found);
    } catch (err) {
      setError(err.message || 'Could not search applications. Please try again.');
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    const incoming = location.state?.query;
    if (incoming) {
      setQuery(incoming);
      runSearch(incoming);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state]);

  const handleSearch = (e) => {
    e.preventDefault();
    runSearch(query);
  };

  return (
    <div>
      <PageHeader
        title="Track Your Application"
        subtitle="Enter your Application ID or Token Number to see live status."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Track Application' }]}
      />

      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <form onSubmit={handleSearch} className="card mb-8">
          <label className="label-text"><Search size={14} className="mr-1 inline" /> Application ID or Token Number</label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input value={query} onChange={(e) => { setQuery(e.target.value); setError(''); }} className="input-field flex-1" placeholder="e.g. APP20261018001 or TKN-0142" />
            <button type="submit" disabled={searching} className="btn-primary whitespace-nowrap disabled:opacity-60">
              {searching ? <><Loader size={18} className="animate-spin" /> Searching…</> : <><Search size={18} /> Track Status</>}
            </button>
          </div>
          {error && <div className="mt-3 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"><AlertCircle size={16} /> {error}</div>}
          <div className="mt-3 rounded-lg bg-cream-100 px-3 py-2 text-xs text-gray-600">
            <p className="font-semibold text-gray-700">Try these sample IDs:</p>
            <p>APP20261018001 (Pending Verification) · APP20261018002 (Verified) · APP20261018003 (Payment Processed)</p>
          </div>
        </form>

        {result && (
          <div className="animate-slide-up space-y-6">
            {/* Token card */}
            <div className="card bg-gradient-to-br from-kisan-50 to-cream-100">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-kisan-600 text-white"><Receipt size={24} /></div>
                  <div>
                    <p className="text-xs text-gray-500">Token Number</p>
                    <p className="text-2xl font-bold text-kisan-700">{result.tokenNo}</p>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-xs text-gray-500">Application ID</p>
                  <p className="font-mono text-sm font-semibold text-gray-800">{result.id}</p>
                  <div className="mt-1.5"><StatusBadge status={result.status} /></div>
                </div>
              </div>
            </div>

            {/* Status tracker */}
            <div className="card">
              <h3 className="mb-4 text-sm font-semibold text-gray-800">Application Progress</h3>
              <StatusTracker currentStatus={result.status} />
            </div>

            {/* Details */}
            <div className="card">
              <h3 className="mb-4 text-sm font-semibold text-gray-800">Application Details</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Detail icon={Wheat} label="Crop" value={result.crop} />
                <Detail icon={Scale} label="Quantity" value={`${result.quantity} ${result.unit}`} />
                <Detail icon={MapPin} label="Procurement Centre" value={result.centre} />
                <Detail icon={Calendar} label="Appointment Date" value={result.appointmentDate} />
                <Detail icon={Clock} label="Appointment Time" value={result.appointmentTime} />
                <Detail icon={Receipt} label="Submitted On" value={result.submittedOn} />
              </div>
              {result.paymentAmount && (
                <div className="mt-4 flex items-center gap-3 rounded-lg bg-kisan-50 p-4">
                  <Wallet size={20} className="text-kisan-700" />
                  <div>
                    <p className="text-xs text-kisan-600">Payment Processed</p>
                    <p className="text-lg font-bold text-kisan-700">₹{result.paymentAmount.toLocaleString('en-IN')}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link to="/dashboard" className="btn-secondary flex-1">Go to Dashboard</Link>
              <Link to="/submit-crop" className="btn-primary flex-1">Submit Another Crop <ArrowRight size={16} /></Link>
            </div>
          </div>
        )}

        {!result && searched && !error && !searching && (
          <div className="card text-center text-gray-600">No application found.</div>
        )}
      </div>
    </div>
  );
}

function Detail({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-lg bg-gray-50 p-3">
      <Icon size={18} className="mt-0.5 text-gray-400" />
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-sm font-semibold text-gray-800">{value}</p>
      </div>
    </div>
  );
}
