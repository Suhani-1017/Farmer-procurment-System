import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, Phone, KeyRound, AlertCircle, Info, Loader } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { loginFarmer, setSession } from '../data/store';

export default function FarmerLogin() {
  const navigate = useNavigate();
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^\d{10}$/.test(mobile)) { setError('Enter a valid 10-digit mobile number'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setSubmitting(true);
    try {
      const farmer = await loginFarmer(mobile, password);
      if (!farmer) {
        setError('No account found with this mobile number. Please register first, or use a demo account below.');
        setSubmitting(false);
        return;
      }
      setSession(farmer);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Could not log in. Please try again.');
      setSubmitting(false);
    }
  };

  const fillDemo = (demoMobile) => {
    setMobile(demoMobile);
    setPassword('demo123');
    setError('');
  };

  return (
    <div>
      <PageHeader title="Farmer Login" subtitle="Access your dashboard to submit crops and track applications." breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Login' }]} />
      <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
        <div className="card">
          <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-kisan-100 text-kisan-700"><LogIn size={22} /></div>
            <div>
              <h2 className="text-lg font-semibold text-gray-800">Welcome Back</h2>
              <p className="text-xs text-gray-500">Login with your registered mobile number</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label-text"><Phone size={14} className="mr-1 inline" /> Mobile Number</label>
              <div className="flex">
                <span className="inline-flex items-center rounded-l-lg border border-r-0 border-gray-300 bg-gray-50 px-3 text-sm text-gray-500">+91</span>
                <input value={mobile} onChange={(e) => { setMobile(e.target.value); setError(''); }} className="input-field !rounded-l-none" placeholder="10-digit number" maxLength="10" />
              </div>
            </div>
            <div>
              <label className="label-text"><KeyRound size={14} className="mr-1 inline" /> Password</label>
              <input type="password" value={password} onChange={(e) => { setPassword(e.target.value); setError(''); }} className="input-field" placeholder="Enter your password" />
            </div>
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-gray-600"><input type="checkbox" className="rounded border-gray-300 text-kisan-600 focus:ring-kisan-500" /> Remember me</label>
              <button type="button" className="font-medium text-kisan-700 hover:underline">Forgot password?</button>
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full disabled:opacity-60">
              {submitting ? <><Loader size={18} className="animate-spin" /> Logging in…</> : <><LogIn size={18} /> Login to Dashboard</>}
            </button>
          </form>

          <div className="mt-6 rounded-lg bg-cream-100 p-3 text-xs text-gray-600">
            <p className="flex items-center gap-1.5 font-semibold text-gray-700"><Info size={13} /> Demo accounts (click to fill):</p>
            <div className="mt-2 flex flex-col gap-1">
              <button type="button" onClick={() => fillDemo('9876543210')} className="rounded px-2 py-1 text-left hover:bg-cream-200">Ramesh Patil — 9876543210</button>
              <button type="button" onClick={() => fillDemo('9123456780')} className="rounded px-2 py-1 text-left hover:bg-cream-200">Harpreet Singh — 9123456780</button>
              <p className="mt-1 px-2 text-gray-500">Password: demo123</p>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-gray-600">
            New to KisanSetu? <Link to="/register" className="font-semibold text-kisan-700 hover:underline">Register here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
