import { Link } from 'react-router-dom';

export default function PageHeader({ title, subtitle, breadcrumbs = [], action }) {
  return (
    <div className="border-b border-kisan-100 bg-gradient-to-br from-kisan-50 to-cream-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {breadcrumbs.length > 0 && (
          <nav className="mb-3 flex flex-wrap items-center gap-1 text-xs text-gray-500">
            {breadcrumbs.map((b, i) => (
              <span key={i} className="flex items-center gap-1">
                {b.to ? (
                  <Link to={b.to} className="hover:text-kisan-700">{b.label}</Link>
                ) : (
                  <span className="text-gray-700">{b.label}</span>
                )}
                {i < breadcrumbs.length - 1 && <span className="text-gray-400">/</span>}
              </span>
            ))}
          </nav>
        )}
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 md:text-3xl">{title}</h1>
            {subtitle && <p className="mt-1.5 max-w-2xl text-sm text-gray-600">{subtitle}</p>}
          </div>
          {action}
        </div>
      </div>
    </div>
  );
}
