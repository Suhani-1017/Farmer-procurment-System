import { useState, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, LayoutDashboard, Shield, LogOut } from 'lucide-react';
import Logo from './Logo';
import { getLoggedInFarmer, clearSession } from '../data/store';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [farmer, setFarmer] = useState(null);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const f = await getLoggedInFarmer();
        if (active) setFarmer(f);
      } catch {
        if (active) setFarmer(null);
      }
    };
    refresh();
    window.addEventListener('kisansetu:session', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      active = false;
      window.removeEventListener('kisansetu:session', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const handleLogout = () => {
    clearSession();
    setFarmer(null);
    setOpen(false);
    window.dispatchEvent(new CustomEvent('kisansetu:session'));
  };

  const linkClass = ({ isActive }) =>
    `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
      isActive ? 'bg-kisan-100 text-kisan-700' : 'text-gray-600 hover:bg-gray-100 hover:text-kisan-700'
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-kisan-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo size="md" />

        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/" className={linkClass} end>Home</NavLink>
          <NavLink to="/schedule" className={linkClass}>Procurement Schedule</NavLink>
          <NavLink to="/track" className={linkClass}>Track Application</NavLink>
          {farmer ? (
            <>
              <NavLink to="/dashboard" className={linkClass}>My Dashboard</NavLink>
              <button onClick={handleLogout} className="btn-outline ml-2 !py-1.5">
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/register" className={linkClass}>Register</NavLink>
              <Link to="/dashboard" className="btn-outline ml-2 !py-1.5">
                <LayoutDashboard size={16} /> Dashboard
              </Link>
            </>
          )}
          <Link to="/admin" className="ml-2 inline-flex items-center gap-1.5 rounded-lg bg-kisan-600 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-kisan-700">
            <Shield size={16} /> Admin
          </Link>
        </nav>

        <button className="rounded-md p-2 text-gray-600 hover:bg-gray-100 md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-kisan-100 bg-white md:hidden">
          <nav className="space-y-1 px-4 py-3">
            <NavLink to="/" className={linkClass} end onClick={() => setOpen(false)}>Home</NavLink>
            <NavLink to="/schedule" className={linkClass} onClick={() => setOpen(false)}>Procurement Schedule</NavLink>
            <NavLink to="/track" className={linkClass} onClick={() => setOpen(false)}>Track Application</NavLink>
            {farmer ? (
              <>
                <NavLink to="/dashboard" className={linkClass} onClick={() => setOpen(false)}>My Dashboard</NavLink>
                <button onClick={handleLogout} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-kisan-700">
                  <LogOut size={16} /> Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/register" className={linkClass} onClick={() => setOpen(false)}>Register</NavLink>
                <NavLink to="/login" className={linkClass} onClick={() => setOpen(false)}>Farmer Login</NavLink>
                <NavLink to="/dashboard" className={linkClass} onClick={() => setOpen(false)}>Farmer Dashboard</NavLink>
              </>
            )}
            <NavLink to="/admin" className={linkClass} onClick={() => setOpen(false)}>Admin Dashboard</NavLink>
          </nav>
        </div>
      )}
    </header>
  );
}
