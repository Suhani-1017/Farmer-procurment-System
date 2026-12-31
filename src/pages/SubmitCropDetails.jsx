import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText, Wheat, Scale, MapPin, Calendar, Clock, CheckCircle,
  Receipt, ArrowRight, Info, AlertCircle,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { getCrops, getSchedule, getLoggedInFarmer, addApplication } from '../data/store';

export default function SubmitCropDetails() {
  const [farmer, setFarmer] = useState(null);
  const [crops, setCrops] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState({ crop: '', quantity: '', scheduleId: '' });
  const [errors, setErrors] = useState({});
  const [receipt, setReceipt] = useState(null);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([getCrops(), getSchedule(), getLoggedInFarmer()])
      .then(([c, s, f]) => {
        if (!active) return;
        setCrops(c);
        setSchedule(s);
        setFarmer(f);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err.message || 'Could not load data');
        setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const selectedCrop = crops.find((c) => c.id === form.crop);
  const availableSchedules = schedule.filter((s) => s.cropId === selectedCrop?.id && s.booked < s.slots);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value, ...(e.target.name === 'crop' && { scheduleId: '' }) });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const validate = () => {
    const e = {};
    if (!form.crop) e.crop = 'Please select a crop';
    if (!form.quantity || Number(form.quantity) <= 0) e.quantity = 'Enter quantity in quintals';
    if (!form.scheduleId) e.scheduleId = 'Please select a procurement slot';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitError('');
    const sch = schedule.find((s) => s.id === form.scheduleId);
    const tokenNo = `TKN-${String(Math.floor(Math.random() * 900) + 100).padStart(4, '0')}`;
    const appId = `APP${Date.now().toString().slice(-8)}`;
    const today = new Date().toISOString().slice(0, 10);
    const appPayload = {
      id: appId,
      farmerId: farmer.id,
      farmerName: farmer.name,
      cropId: selectedCrop.id,
      crop: selectedCrop.name,
      centreId: sch.centreId,
      centre: sch.centre,
      scheduleId: sch.id,
      quantity: Number(form.quantity),
      unit: selectedCrop.unit,
      tokenNo,
      status: 'Submitted',
      submittedOn: today,
      appointmentDate: sch.date,
      appointmentTime: sch.window,
    };
    try {
      const saved = await addApplication(appPayload);
      setReceipt({
        ...saved,
        msp: selectedCrop.minPrice,
        total: Number(form.quantity) * selectedCrop.minPrice,
        appId,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(err.message || 'Could not submit your crop details. Please try again.');
    }
  };

  if (loading) {
    return (
      <div>
        <PageHeader title="Submit Crop Details" breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Submit Crop' }]} />
        <div className="mx-auto max-w-4xl px-4 py-16 text-sm text-gray-500 sm:px-6">Loading…</div>
      </div>
    );
  }

  if (receipt) {
    return (
      <div>
        <PageHeader title="Crop Details Submitted" breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Dashboard', to: '/dashboard' }, { label: 'Submit Crop' }]} />
        <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
          <div className="card">
            <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-kisan-100 text-kisan-700"><Receipt size={22} /></div>
              <div>
                <h2 className="text-lg font-semibold text-gray-800">Appointment Token Generated</h2>
                <p className="text-xs text-gray-500">Bring this token to the procurement centre</p>
              </div>
            </div>

            <div className="rounded-lg border-2 border-dashed border-kisan-300 bg-kisan-50 p-5 text-center">
              <p className="text-xs text-gray-500">Your Token Number</p>
              <p className="text-3xl font-bold text-kisan-700">{receipt.tokenNo}</p>
              <p className="mt-1 text-sm text-gray-600">Application ID: <span className="font-mono font-semibold">{receipt.appId}</span></p>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg bg-gray-50 p-4">
                <p className="text-xs text-gray-500">Crop</p>
                <p className="font-semibold text-gray-800">{receipt.crop}</p>
              </div>
              <div className="rounded-lg bg-gray-50 p-4">
                <p className="text-xs text-gray-500">Quantity</p>
                <p className="font-semibold text-gray-800">{receipt.quantity} {receipt.unit}</p>
              </div>
              <div className="rounded-lg bg-gray-50 p-4">
                <p className="text-xs text-gray-500">MSP Rate</p>
                <p className="font-semibold text-gray-800">₹{receipt.msp.toLocaleString('en-IN')} / {receipt.unit}</p>
              </div>
              <div className="rounded-lg bg-kisan-50 p-4">
                <p className="text-xs text-kisan-600">Estimated Payment</p>
                <p className="font-bold text-kisan-700">₹{receipt.total.toLocaleString('en-IN')}</p>
              </div>
              <div className="rounded-lg bg-gray-50 p-4 sm:col-span-2">
                <p className="text-xs text-gray-500">Procurement Centre</p>
                <p className="font-semibold text-gray-800">{receipt.centre}</p>
              </div>
              <div className="rounded-lg bg-gray-50 p-4">
                <p className="text-xs text-gray-500 flex items-center gap-1"><Calendar size={12} /> Appointment Date</p>
                <p className="font-semibold text-gray-800">{receipt.appointmentDate}</p>
              </div>
              <div className="rounded-lg bg-gray-50 p-4">
                <p className="text-xs text-gray-500 flex items-center gap-1"><Clock size={12} /> Time Window</p>
                <p className="font-semibold text-gray-800">{receipt.appointmentTime}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link to="/track" state={{ query: receipt.appId }} className="btn-primary flex-1">Track This Application <ArrowRight size={16} /></Link>
              <Link to="/dashboard" className="btn-secondary flex-1">Go to Dashboard</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Submit Crop Details"
        subtitle="Enter your crop and choose a procurement slot to receive an appointment token."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Dashboard', to: '/dashboard' }, { label: 'Submit Crop' }]}
      />

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        {loadError && (
          <div className="mb-6 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={18} /> {loadError}
          </div>
        )}
        {submitError && (
          <div className="mb-6 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={18} /> {submitError}
          </div>
        )}
        {!farmer ? (
          <div className="card mx-auto max-w-md text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-kisan-100 text-kisan-700">
              <Info size={28} />
            </div>
            <h2 className="text-lg font-bold text-gray-800">Login Required</h2>
            <p className="mt-2 text-sm text-gray-600">
              You need to be logged in as a registered farmer to submit crop details and receive a procurement token.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link to="/login" className="btn-primary">Login Now</Link>
              <Link to="/register" className="btn-secondary">Register as Farmer</Link>
            </div>
          </div>
        ) : (
        <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">
          <div className="card lg:col-span-2">
            <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-kisan-100 text-kisan-700"><FileText size={22} /></div>
              <h2 className="text-lg font-semibold text-gray-800">Crop Information</h2>
            </div>

            <div className="space-y-5">
              <div>
                <label className="label-text"><Wheat size={14} className="mr-1 inline" /> Select Crop</label>
                <select name="crop" value={form.crop} onChange={handleChange} className="input-field">
                  <option value="">— Choose a crop —</option>
                  {crops.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} ({c.hindiName}) — ₹{c.minPrice.toLocaleString('en-IN')}/{c.unit}</option>
                  ))}
                </select>
                {errors.crop && <p className="mt-1 text-xs text-red-600">{errors.crop}</p>}
              </div>

              <div>
                <label className="label-text"><Scale size={14} className="mr-1 inline" /> Quantity (in quintals)</label>
                <input name="quantity" type="number" step="0.5" value={form.quantity} onChange={handleChange} className="input-field" placeholder="e.g. 28" />
                {errors.quantity && <p className="mt-1 text-xs text-red-600">{errors.quantity}</p>}
                {selectedCrop && form.quantity && (
                  <p className="mt-2 rounded-lg bg-kisan-50 px-3 py-2 text-sm text-kisan-700">
                    Estimated payment at MSP: <span className="font-bold">₹{(Number(form.quantity) * selectedCrop.minPrice).toLocaleString('en-IN')}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="label-text"><MapPin size={14} className="mr-1 inline" /> Choose Procurement Slot</label>
                {selectedCrop ? (
                  availableSchedules.length > 0 ? (
                    <div className="space-y-2">
                      {availableSchedules.map((s) => {
                        const left = s.slots - s.booked;
                        return (
                          <label key={s.id} className={`flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors ${form.scheduleId === s.id ? 'border-kisan-500 bg-kisan-50' : 'border-gray-200 hover:border-kisan-300'}`}>
                            <div className="flex items-start gap-3">
                              <input type="radio" name="scheduleId" value={s.id} checked={form.scheduleId === s.id} onChange={handleChange} className="mt-1 text-kisan-600 focus:ring-kisan-500" />
                              <div>
                                <p className="text-sm font-semibold text-gray-800">{s.centre}</p>
                                <p className="text-xs text-gray-500">{s.date} · {s.window}</p>
                              </div>
                            </div>
                            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${left < 20 ? 'bg-amber-100 text-amber-700' : 'bg-kisan-100 text-kisan-700'}`}>{left} slots left</span>
                          </label>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">No open slots for {selectedCrop.name} right now. Please check the schedule page.</p>
                  )
                ) : (
                  <p className="rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-500">Select a crop first to see available slots.</p>
                )}
                {errors.scheduleId && <p className="mt-1 text-xs text-red-600">{errors.scheduleId}</p>}
              </div>
            </div>

            <button type="submit" className="btn-primary mt-6 w-full"><CheckCircle size={18} /> Submit & Generate Token</button>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="card bg-cream-100">
              <h3 className="text-sm font-semibold text-gray-800">How it works</h3>
              <ol className="mt-3 space-y-3 text-sm text-gray-600">
                <li className="flex gap-2"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-kisan-600 text-xs text-white">1</span> Select your crop and quantity</li>
                <li className="flex gap-2"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-kisan-600 text-xs text-white">2</span> Pick an available procurement slot</li>
                <li className="flex gap-2"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-kisan-600 text-xs text-white">3</span> Receive your token & appointment time</li>
                <li className="flex gap-2"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-kisan-600 text-xs text-white">4</span> Bring your produce on the appointment date</li>
              </ol>
            </div>
            <div className="card">
              <h3 className="text-sm font-semibold text-gray-800">Current MSP Rates</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {crops.slice(0, 4).map((c) => (
                  <li key={c.id} className="flex justify-between"><span className="text-gray-600">{c.name}</span><span className="font-semibold text-kisan-700">₹{c.minPrice.toLocaleString('en-IN')}/{c.unit}</span></li>
                ))}
              </ul>
              <Link to="/schedule" className="mt-3 inline-flex text-sm font-semibold text-kisan-700 hover:underline">View all crops <ArrowRight size={14} className="inline" /></Link>
            </div>
          </div>
        </form>
        )}
      </div>
    </div>
  );
}
