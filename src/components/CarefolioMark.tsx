import { Activity } from 'lucide-react';

export function CarefolioMark({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <span className="inline-flex items-center justify-center rounded-lg bg-[#0f766e] text-white p-1.5">
      <Activity className={className} strokeWidth={1.75} />
    </span>
  );
}
