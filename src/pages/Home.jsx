import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck, UserPlus, FileText, Search, Truck,
  Sprout, ArrowRight, Megaphone, Wallet,
  MapPin,
} from 'lucide-react';
import { getAnnouncements } from '../data/store';

const farmerPhotos = [
  { src: 'https://images.pexels.com/photos/15897512/pexels-photo-15897512.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', alt: 'Portrait of a smiling elderly Indian man in a vibrant orange turban and traditional attire' },
  { src: 'https://images.pexels.com/photos/40662955/pexels-photo-40662955.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', alt: 'An Indian farmer in red turban standing with his decorated ox on a sunny day' },
  { src: 'https://images.pexels.com/photos/5933416/pexels-photo-5933416.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', alt: 'Portrait of an elderly Indian farmer wearing a headscarf against a lush rural backdrop' },
  { src: 'https://images.pexels.com/photos/9321530/pexels-photo-9321530.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', alt: 'Elderly farmer in India holding fresh green saplings' },
  { src: 'https://images.pexels.com/photos/5940095/pexels-photo-5940095.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', alt: 'Portrait of an elderly Indian farmer in a coconut grove' },
  { src: 'https://images.pexels.com/photos/3996374/pexels-photo-3996374.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', alt: 'An Indian farmer in traditional attire standing with cattle in a rural landscape' },
  { src: 'https://images.pexels.com/photos/11688197/pexels-photo-11688197.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', alt: 'Two men in traditional attire harvesting crops in a foggy field' },
  { src: 'https://images.pexels.com/photos/16244266/pexels-photo-16244266.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', alt: 'Elderly farmer standing in an agricultural field in Palanpur, India' },
  { src: 'https://images.pexels.com/photos/4975380/pexels-photo-4975380.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', alt: 'A happy senior man in a field holding a basket filled with fresh vegetables' },
  { src: 'https://images.pexels.com/photos/30320066/pexels-photo-30320066.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', alt: 'Three farmers working in a rural field during harvest in India' },
];

const features = [
  { icon: UserPlus, title: 'Crop Registration', desc: 'Register once with your mobile number and farm details to get a Farmer ID.', link: '/register' },
  { icon: CalendarCheck, title: 'Procurement Schedule', desc: 'View upcoming crop procurement dates, centres and available slots.', link: '/schedule' },
  { icon: FileText, title: 'Token Booking', desc: 'Submit your crop and quantity to receive an appointment token instantly.', link: '/submit-crop' },
  { icon: Search, title: 'Application Tracking', desc: 'Follow your application from submission to payment with a live status tracker.', link: '/track' },
];

const steps = [
  { icon: UserPlus, title: 'Register as Farmer', desc: 'Sign up with your mobile number and basic farm details.' },
  { icon: CalendarCheck, title: 'Check Schedule', desc: 'See which crops are being procured and pick a convenient slot.' },
  { icon: FileText, title: 'Submit Crop Details', desc: 'Enter crop, quantity and preferred centre to get your token.' },
  { icon: Truck, title: 'Visit Centre & Get Paid', desc: 'Bring your produce on the appointment date and receive MSP payment.' },
];

const demoStats = [
  { icon: MapPin, value: '5', label: 'Active Procurement Centres', note: 'across 3 states' },
  { icon: FileText, value: '880+', label: 'Applications Processed', note: 'demonstration figure' },
  { icon: Wallet, value: '₹14.2 L', label: 'MSP Payments Disbursed', note: 'demonstration figure' },
];

export default function Home() {
  const [announcements, setAnnouncements] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setPhotoIndex((i) => (i + 1) % farmerPhotos.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    getAnnouncements()
      .then((rows) => { if (active) setAnnouncements(rows); })
      .catch(() => { if (active) setLoadError(true); });
    return () => { active = false; };
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-kisan-100 px-3 py-1 text-xs font-semibold text-kisan-700">
                <Sprout size={14} /> Farmers' Procurement Status Information System
              </span>
              <h1 className="mt-4 text-3xl font-bold leading-tight text-gray-900 sm:text-4xl lg:text-5xl">
                Connecting farmers to fair crop procurement
              </h1>
              <p className="mt-4 max-w-xl text-base text-gray-600 sm:text-lg">
                Check procurement schedules, submit your crop details, receive an appointment token and track your application — all in one place.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link to="/register" className="btn-primary">
                  <UserPlus size={18} /> Register as Farmer
                </Link>
                <Link to="/track" className="btn-outline">
                  <Search size={18} /> Track Application
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-gray-600">
                <div className="flex items-center gap-2"><CalendarCheck size={16} className="text-kisan-600" /> 6 active centres</div>
                <div className="flex items-center gap-2"><Sprout size={16} className="text-kisan-600" /> Simple 4-step process</div>
              </div>
            </div>

            <div className="relative">
              <div className="relative overflow-hidden rounded-2xl shadow-lg ring-1 ring-kisan-100">
                {farmerPhotos.map((photo, i) => (
                  <img
                    key={photo.src}
                    src={photo.src}
                    alt={photo.alt}
                    className={`h-72 w-full object-cover transition-opacity duration-700 sm:h-80 lg:h-96 ${i === photoIndex ? 'opacity-100' : 'absolute inset-0 opacity-0'}`}
                    loading={i === 0 ? 'eager' : 'lazy'}
                  />
                ))}
              </div>
              <div className="absolute -bottom-5 -left-3 hidden rounded-xl bg-white p-4 shadow-lg ring-1 ring-kisan-100 sm:block">
                <p className="text-xs text-gray-500">Wheat MSP (Rabi 2026)</p>
                <p className="text-lg font-bold text-kisan-700">₹2,125<span className="text-xs font-normal text-gray-500">/quintal</span></p>
              </div>
              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-black/30 px-2.5 py-1.5 backdrop-blur">
                {farmerPhotos.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Photo ${i + 1}`}
                    onClick={() => setPhotoIndex(i)}
                    className={`h-2 rounded-full transition-all ${i === photoIndex ? 'w-5 bg-white' : 'w-2 bg-white/60 hover:bg-white/90'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-kisan-50/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="section-title">Everything a farmer needs</h2>
            <p className="mt-2 text-gray-600">From registration to payment — the complete procurement journey in simple steps.</p>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <Link key={f.title} to={f.link} className="card group">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-kisan-100 text-kisan-700 transition-colors group-hover:bg-kisan-600 group-hover:text-white">
                  <f.icon size={24} />
                </div>
                <h3 className="text-base font-semibold text-gray-800">{f.title}</h3>
                <p className="mt-1.5 text-sm text-gray-600">{f.desc}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-kisan-700">
                  Learn more <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="section-title">How KisanSetu Works</h2>
            <p className="mt-2 text-gray-600">Four simple steps from registering your farm to receiving payment.</p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-4">
            {steps.map((s, i) => (
              <div key={s.title} className="relative text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-kisan-500 to-kisan-700 text-white shadow-md">
                  <s.icon size={28} />
                </div>
                <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-5xl font-bold text-kisan-100">0{i + 1}</span>
                <h3 className="mt-2 text-base font-semibold text-gray-800">{s.title}</h3>
                <p className="mt-1 text-sm text-gray-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Statistics */}
      <section className="bg-kisan-700 py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold sm:text-3xl">KisanSetu in Numbers</h2>
            <p className="mt-2 text-sm text-kisan-100/90">
              <span className="rounded bg-white/15 px-2 py-0.5 font-semibold">Demonstration data</span> — illustrative figures for this prototype.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {demoStats.map((s) => (
              <div key={s.label} className="rounded-xl bg-white/10 p-5 text-center backdrop-blur">
                <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-white/15">
                  <s.icon size={22} />
                </div>
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="mt-1 text-sm font-medium">{s.label}</p>
                <p className="mt-0.5 text-[11px] text-kisan-100/70">{s.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Announcements */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="section-title">Latest Procurement Announcements</h2>
            <p className="mt-1 text-gray-600">Stay up to date with the latest schedules and MSP updates.</p>
          </div>
          <Link to="/schedule" className="hidden btn-outline sm:inline-flex">
            View Full Schedule <ArrowRight size={14} />
          </Link>
        </div>
        {loadError ? (
          <p className="mt-8 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">Could not load announcements right now. Please try again later.</p>
        ) : announcements.length === 0 ? (
          <p className="mt-8 text-sm text-gray-500">Loading announcements…</p>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {announcements.map((a) => (
              <div key={a.id} className="card flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-kisan-100 text-kisan-700">
                  <Megaphone size={20} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-kisan-600 px-2 py-0.5 text-[10px] font-semibold uppercase text-white">{a.tag}</span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-semibold text-gray-800">{a.title}</h3>
                  <p className="mt-1 text-sm text-gray-600">{a.body}</p>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="mt-6 text-center sm:hidden">
          <Link to="/schedule" className="btn-outline">View Full Schedule <ArrowRight size={14} /></Link>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-kisan-600 to-kisan-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 text-center sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold sm:text-3xl">Ready to sell your crop at a fair price?</h2>
          <p className="mt-2 text-kisan-50/90">Register today and book your procurement slot in minutes.</p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/register" className="btn-primary !bg-white !text-kisan-700 hover:!bg-kisan-50">
              <UserPlus size={18} /> Register Now
            </Link>
            <Link to="/login" className="btn-secondary !border-white !bg-transparent !text-white hover:!bg-white/10">
              Login to Dashboard
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
