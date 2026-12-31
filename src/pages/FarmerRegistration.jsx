import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UserPlus, CheckCircle, User, Phone, MapPin, Globe, Languages, KeyRound, LockKeyhole, Loader, AlertCircle,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { registerFarmer } from '../data/store';

const states = [
  'Madhya Pradesh', 'Maharashtra', 'Punjab', 'Haryana', 'Uttar Pradesh',
  'Rajasthan', 'Gujarat', 'Karnataka', 'Tamil Nadu', 'Bihar',
];

const languages = ['English', 'Hindi', 'Marathi', 'Punjabi', 'Haryanvi', 'Gujarati', 'Kannada', 'Tamil'];

const initialForm = {
  name: '',
  mobile: '',
  village: '',
  district: '',
  state: 'Madhya Pradesh',
  preferredLanguage: 'English',
  password: '',
  confirmPassword: '',
};

export default function FarmerRegistration() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [registered, setRegistered] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.name.trim()) nextErrors.name = 'Please enter your full name';
    if (!/^[6-9]\d{9}$/.test(form.mobile)) nextErrors.mobile = 'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8 or 9';
    if (!form.village.trim()) nextErrors.village = 'Please enter your village';
    if (!form.district.trim()) nextErrors.district = 'Please enter your district';
    if (!form.state) nextErrors.state = 'Please select your state';
    if (!form.preferredLanguage) nextErrors.preferredLanguage = 'Please select your preferred language';
    if (form.password.length < 6) nextErrors.password = 'Password must be at least 6 characters';
    if (!form.confirmPassword) nextErrors.confirmPassword = 'Please confirm your password';
    else if (form.password !== form.confirmPassword) nextErrors.confirmPassword = 'Passwords do not match';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    if (!validate()) return;
    setSubmitting(true);
    try {
      const farmer = await registerFarmer(form);
      setRegistered(farmer);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(err.message || 'Could not save your registration. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (registered) {
    return (
      <div>
        <PageHeader title="Farmer Registration" breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Register' }]} />
        <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
          <div className="card text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-kisan-100 text-kisan-700">
              <CheckCircle size={36} />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Registration Saved</h2>
            <p className="mt-2 text-sm text-gray-600">
              The details for <span className="font-semibold">{registered.name}</span> were saved successfully.
            </p>
            <div className="mt-6 rounded-lg bg-kisan-50 p-4 text-left">
              <div className="grid gap-3 text-sm sm:grid-cols-2">
                <div><p className="text-xs text-gray-500">Farmer ID</p><p className="font-semibold text-kisan-700">{registered.id}</p></div>
                <div><p className="text-xs text-gray-500">Mobile Number</p><p className="font-semibold text-gray-800">+91 {registered.mobile}</p></div>
                <div><p className="text-xs text-gray-500">Preferred Language</p><p className="font-semibold text-gray-800">{registered.preferredLanguage}</p></div>
                <div><p className="text-xs text-gray-500">Location</p><p className="font-semibold text-gray-800">{registered.village}, {registered.district}</p></div>
              </div>
            </div>
            <p className="mt-4 text-xs text-gray-500">You can use these details to log in on any device.</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link to="/login" className="btn-primary">Continue to Farmer Login</Link>
              <Link to="/schedule" className="btn-secondary">View Procurement Schedule</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Farmer Registration"
        subtitle="Create a profile to submit crops and track procurement applications."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Register' }]}
      />
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
        {submitError && (
          <div className="mb-6 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={18} /> {submitError}
          </div>
        )}
        <form onSubmit={handleSubmit} noValidate className="card">
          <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-kisan-100 text-kisan-700"><UserPlus size={22} /></div>
            <div>
              <h2 className="text-lg font-semibold text-gray-800">Create Your Farmer Profile</h2>
              <p className="text-xs text-gray-500">All fields are required</p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full Name" icon={User} error={errors.name} className="sm:col-span-2">
              <input id="name" name="name" value={form.name} onChange={handleChange} className="input-field" placeholder="e.g. Ramesh Patil" aria-invalid={Boolean(errors.name)} />
            </Field>

            <Field label="Mobile Number" icon={Phone} error={errors.mobile} hint="Use a 10-digit Indian mobile number">
              <div className="flex">
                <span className="inline-flex items-center rounded-l-lg border border-r-0 border-gray-300 bg-gray-50 px-3 text-sm text-gray-500">+91</span>
                <input id="mobile" name="mobile" type="tel" inputMode="numeric" value={form.mobile} onChange={handleChange} className="input-field !rounded-l-none" placeholder="9876543210" maxLength="10" aria-invalid={Boolean(errors.mobile)} />
              </div>
            </Field>

            <Field label="Village" icon={MapPin} error={errors.village}>
              <input id="village" name="village" value={form.village} onChange={handleChange} className="input-field" placeholder="e.g. Anjangaon" aria-invalid={Boolean(errors.village)} />
            </Field>

            <Field label="District" icon={MapPin} error={errors.district}>
              <input id="district" name="district" value={form.district} onChange={handleChange} className="input-field" placeholder="e.g. Indore" aria-invalid={Boolean(errors.district)} />
            </Field>

            <Field label="State" icon={Globe} error={errors.state}>
              <select id="state" name="state" value={form.state} onChange={handleChange} className="input-field" aria-invalid={Boolean(errors.state)}>
                {states.map((state) => <option key={state} value={state}>{state}</option>)}
              </select>
            </Field>

            <Field label="Preferred Language" icon={Languages} error={errors.preferredLanguage}>
              <select id="preferredLanguage" name="preferredLanguage" value={form.preferredLanguage} onChange={handleChange} className="input-field" aria-invalid={Boolean(errors.preferredLanguage)}>
                {languages.map((language) => <option key={language} value={language}>{language}</option>)}
              </select>
            </Field>

            <Field label="Password" icon={KeyRound} error={errors.password} hint="At least 6 characters">
              <input id="password" name="password" type="password" value={form.password} onChange={handleChange} className="input-field" placeholder="Create a password" aria-invalid={Boolean(errors.password)} />
            </Field>

            <Field label="Confirm Password" icon={LockKeyhole} error={errors.confirmPassword}>
              <input id="confirmPassword" name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} className="input-field" placeholder="Type your password again" aria-invalid={Boolean(errors.confirmPassword)} />
            </Field>
          </div>

          <div className="mt-8 flex flex-col gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-gray-500">Already registered? <Link to="/login" className="font-semibold text-kisan-700 hover:underline">Login here</Link></p>
            <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-60">
              {submitting ? <><Loader size={18} className="animate-spin" /> Saving…</> : <><UserPlus size={18} /> Save Profile</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, icon: Icon, error, hint, className = '', children }) {
  return (
    <div className={className}>
      <label htmlFor={children.props.id} className="label-text"><Icon size={14} className="mr-1 inline" /> {label}</label>
      {children}
      {error ? <p className="mt-1 text-xs text-red-600" role="alert">{error}</p> : hint ? <p className="mt-1 text-xs text-gray-500">{hint}</p> : null}
    </div>
  );
}
