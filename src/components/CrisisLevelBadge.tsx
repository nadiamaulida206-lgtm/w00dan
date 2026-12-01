import { AlertOctagon, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { CrisisLevel } from '../types/crisis';

interface CrisisLevelBadgeProps {
  level: CrisisLevel;
  size?: 'sm' | 'md';
}

const LEVEL_CONFIG: Record<
  CrisisLevel,
  {
    label: string;
    shortLabel: string;
    icon: typeof CheckCircle2;
    className: string;
    dotColor: string;
  }
> = {
  rendah: {
    label: 'Level Rendah · Terkendali',
    shortLabel: 'Rendah',
    icon: CheckCircle2,
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
    dotColor: 'bg-emerald-600',
  },
  sedang: {
    label: 'Level Sedang · Waspada',
    shortLabel: 'Sedang',
    icon: AlertTriangle,
    className: 'bg-amber-50 text-amber-800 border-amber-200/80',
    dotColor: 'bg-amber-600',
  },
  tinggi: {
    label: 'Level Tinggi · Kritis',
    shortLabel: 'Tinggi',
    icon: AlertOctagon,
    className: 'bg-red-50 text-red-800 border-red-200/80',
    dotColor: 'bg-red-600',
  },
};

export function CrisisLevelBadge({ level, size = 'md' }: CrisisLevelBadgeProps) {
  const cfg = LEVEL_CONFIG[level];
  const Icon = cfg.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border font-medium whitespace-nowrap shrink-0 ${
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
      } ${cfg.className}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{size === 'sm' ? cfg.shortLabel : cfg.label}</span>
    </span>
  );
}
