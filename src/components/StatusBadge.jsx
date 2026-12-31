export default function StatusBadge({ status }) {
  const map = {
    'Submitted': 'bg-blue-100 text-blue-700 border-blue-200',
    'Pending Verification': 'bg-amber-100 text-amber-700 border-amber-200',
    'Verified': 'bg-kisan-100 text-kisan-700 border-kisan-200',
    'Quality Approved': 'bg-kisan-100 text-kisan-800 border-kisan-300',
    'Payment Processed': 'bg-emerald-100 text-emerald-700 border-emerald-200',
    'Rejected': 'bg-red-100 text-red-700 border-red-200',
  };
  const cls = map[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold ${cls}`}>
      {status}
    </span>
  );
}
