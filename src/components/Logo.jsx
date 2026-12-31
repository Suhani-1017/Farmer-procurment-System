import { Link } from 'react-router-dom';
import { Sprout } from 'lucide-react';

export default function Logo({ size = 'md', light = false }) {
  const sizes = {
    sm: { box: 'h-8 w-8', icon: 18, text: 'text-lg' },
    md: { box: 'h-10 w-10', icon: 22, text: 'text-xl' },
    lg: { box: 'h-14 w-14', icon: 30, text: 'text-2xl' },
  };
  const s = sizes[size];

  return (
    <Link to="/" className="flex items-center gap-2.5">
      <div className={`${s.box} flex items-center justify-center rounded-xl bg-gradient-to-br from-kisan-500 to-kisan-700 shadow-sm`}>
        <Sprout size={s.icon} className="text-white" />
      </div>
      <div className="flex flex-col leading-none">
        <span className={`${s.text} font-bold ${light ? 'text-white' : 'text-kisan-700'}`}>KisanSetu</span>
        <span className={`text-[10px] font-medium ${light ? 'text-kisan-100' : 'text-gray-500'}`}>
          Farmers' Procurement Portal
        </span>
      </div>
    </Link>
  );
}
