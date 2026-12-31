import { Link } from 'react-router-dom';
import { Phone, Mail, MessageCircle, Clock, MapPin, Sprout } from 'lucide-react';
import { helpdeskContacts } from '../data/sampleData';

const iconMap = { phone: Phone, mail: Mail, message: MessageCircle, clock: Clock };

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-kisan-100 bg-kisan-900 text-kisan-50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-kisan-500">
                <Sprout size={22} className="text-white" />
              </div>
              <div>
                <p className="text-lg font-bold text-white">KisanSetu</p>
                <p className="text-xs text-kisan-200">Farmers' Procurement Portal</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-kisan-200">
              An information system helping Indian farmers track crop procurement, submit crop details and receive appointment tokens.
            </p>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wide text-kisan-100">Quick Links</h4>
            <ul className="space-y-2 text-sm text-kisan-200">
              <li><Link to="/" className="hover:text-white">Home</Link></li>
              <li><Link to="/register" className="hover:text-white">Farmer Registration</Link></li>
              <li><Link to="/schedule" className="hover:text-white">Procurement Schedule</Link></li>
              <li><Link to="/track" className="hover:text-white">Track Application</Link></li>
              <li><Link to="/dashboard" className="hover:text-white">Farmer Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wide text-kisan-100">Help & Support</h4>
            <ul className="space-y-3 text-sm text-kisan-200">
              {helpdeskContacts.map((c) => {
                const Icon = iconMap[c.icon] || Phone;
                return (
                  <li key={c.label} className="flex items-start gap-2.5">
                    <Icon size={16} className="mt-0.5 shrink-0 text-kisan-400" />
                    <div>
                      <p className="text-xs text-kisan-300">{c.label}</p>
                      <p className="font-medium text-white">{c.value}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wide text-kisan-100">Visit Us</h4>
            <div className="flex items-start gap-2.5 text-sm text-kisan-200">
              <MapPin size={16} className="mt-0.5 shrink-0 text-kisan-400" />
              <p>Department of Agriculture &amp; Farmers Welfare, Krishi Bhavan, New Delhi – 110001</p>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-kisan-800 pt-6 text-center text-xs text-kisan-300">
          <p>© 2026 KisanSetu — Farmers' Procurement Status Information System. Demonstration portal. Not connected to any real government system.</p>
        </div>
      </div>
    </footer>
  );
}
