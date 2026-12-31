import { CheckCircle, Circle, Clock } from 'lucide-react';
import { statusFlow } from '../data/sampleData';

export default function StatusTracker({ currentStatus }) {
  const currentIndex = statusFlow.indexOf(currentStatus);
  return (
    <div className="flex flex-wrap items-center gap-2">
      {statusFlow.map((step, i) => {
        const done = i < currentIndex;
        const active = i === currentIndex;
        const Icon = done ? CheckCircle : active ? Clock : Circle;
        return (
          <div key={step} className="flex items-center gap-2">
            <div className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
              done ? 'bg-kisan-100 text-kisan-700' : active ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-500'
            }`}>
              <Icon size={14} />
              {step}
            </div>
            {i < statusFlow.length - 1 && <div className={`h-0.5 w-4 ${done ? 'bg-kisan-400' : 'bg-gray-200'}`} />}
          </div>
        );
      })}
    </div>
  );
}
