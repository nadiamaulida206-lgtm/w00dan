import { motion } from 'motion/react';
import { useState } from 'react';
import { SentimentPoint } from '../types/crisis';

interface SentimentChartProps {
  series: {
    '6j': SentimentPoint[];
    '24j': SentimentPoint[];
    '7h': SentimentPoint[];
  };
  selectedBucket: string | null;
  onSelectBucket: (bucket: string | null) => void;
}

type TimeRange = '6j' | '24j' | '7h';

export function SentimentChart({
  series,
  selectedBucket,
  onSelectBucket,
}: SentimentChartProps) {
  const [range, setRange] = useState<TimeRange>('6j');
  const [showNegatif, setShowNegatif] = useState(true);
  const [showPositif, setShowPositif] = useState(true);
  const [showNetral, setShowNetral] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const data = series[range];
  const width = 680;
  const height = 220;
  const padLeft = 36;
  const padRight = 20;
  const padTop = 18;
  const padBottom = 30;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const getX = (index: number) =>
    data.length <= 1
      ? padLeft + chartW / 2
      : padLeft + (index / (data.length - 1)) * chartW;

  const getY = (val: number) => padTop + chartH - (val / 100) * chartH;

  const buildPath = (key: 'negatif' | 'positif' | 'netral') => {
    return data
      .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(idx).toFixed(1)} ${getY(pt[key]).toFixed(1)}`)
      .join(' ');
  };

  const buildArea = (key: 'negatif' | 'positif' | 'netral') => {
    const line = buildPath(key);
    const lastX = getX(data.length - 1).toFixed(1);
    const firstX = getX(0).toFixed(1);
    const baseY = (padTop + chartH).toFixed(1);
    return `${line} L ${lastX} ${baseY} L ${firstX} ${baseY} Z`;
  };

  const activeIdx =
    hoveredIdx !== null
      ? hoveredIdx
      : selectedBucket
      ? data.findIndex((d) => d.label === selectedBucket)
      : data.length - 1;

  const activePoint = data[activeIdx >= 0 ? activeIdx : data.length - 1];

  return (
    <div className="glass-panel rounded-2xl p-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
        <div>
          <h3 className="text-lg font-semibold text-[#0B1530] tracking-tight">
            Grafik Sentimen & Jangkauan Publik
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Klik titik waktu untuk memfilter mention · Persentase sentimen terhadap total percakapan
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#E8EEF8]/80 border border-[#0B1530]/8">
            {(
              [
                { id: '6j', label: '6 Jam' },
                { id: '24j', label: '24 Jam' },
                { id: '7h', label: '7 Hari' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setRange(item.id);
                  onSelectBucket(null);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  range === item.id
                    ? 'bg-[#0F214D] text-white shadow-sm'
                    : 'text-[#0B1530]/70 hover:text-[#0B1530] hover:bg-white/60'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowNegatif((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                showNegatif
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : 'bg-white/60 border-slate-200 text-slate-400'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-red-600" aria-hidden="true" />
              Negatif
            </button>
            <button
              type="button"
              onClick={() => setShowPositif((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                showPositif
                  ? 'bg-blue-50 border-blue-200 text-[#0F214D]'
                  : 'bg-white/60 border-slate-200 text-slate-400'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" aria-hidden="true" />
              Positif
            </button>
            <button
              type="button"
              onClick={() => setShowNetral((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                showNetral
                  ? 'bg-slate-100 border-slate-300 text-slate-700'
                  : 'bg-white/60 border-slate-200 text-slate-400'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-slate-500" aria-hidden="true" />
              Netral
            </button>
          </div>
        </div>
      </div>

      {/* Interactive readout strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#0B1530]/[0.03] border border-[#0B1530]/6 mb-4 text-xs">
        <div className="flex items-center gap-2 text-[#0B1530] font-medium">
          <span>Jendela Waktu:</span>
          <span className="font-mono font-semibold text-[#0F214D]">{activePoint.label}</span>
          {selectedBucket && (
            <button
              type="button"
              onClick={() => onSelectBucket(null)}
              className="text-[#2563EB] hover:underline ml-1 cursor-pointer"
            >
              Reset filter
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-4 tabular-nums font-mono text-xs">
          <span className="text-red-700">Negatif: {activePoint.negatif}%</span>
          <span className="text-[#2563EB]">Positif: {activePoint.positif}%</span>
          <span className="text-slate-600">Netral: {activePoint.netral}%</span>
          <span className="text-[#0B1530] font-semibold">
            Jangkauan: {activePoint.reach.toLocaleString('id-ID')}
          </span>
        </div>
      </div>

      {/* Responsive SVG Chart */}
      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto select-none overflow-visible"
          role="img"
          aria-label="Grafik tren sentimen positif, negatif, dan netral"
        >
          <defs>
            <linearGradient id="negGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DC2626" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#DC2626" stopOpacity="0.01" />
            </linearGradient>
            <linearGradient id="posGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563EB" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines */}
          {[0, 25, 50, 75, 100].map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#0B1530"
                  strokeOpacity="0.08"
                  strokeDasharray={tick === 0 ? undefined : '4 4'}
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px] font-mono"
                >
                  {tick}%
                </text>
              </g>
            );
          })}

          {/* Area fills */}
          {showNegatif && <path d={buildArea('negatif')} fill="url(#negGrad)" />}
          {showPositif && <path d={buildArea('positif')} fill="url(#posGrad)" />}

          {/* Lines */}
          {showNetral && (
            <motion.path
              initial={{ pathLength: 0.4, opacity: 0.6 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.35 }}
              d={buildPath('netral')}
              fill="none"
              stroke="#64748B"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
          )}
          {showPositif && (
            <motion.path
              initial={{ pathLength: 0.4, opacity: 0.6 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.35 }}
              d={buildPath('positif')}
              fill="none"
              stroke="#2563EB"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {showNegatif && (
            <motion.path
              initial={{ pathLength: 0.4, opacity: 0.6 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.35 }}
              d={buildPath('negatif')}
              fill="none"
              stroke="#DC2626"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Interactive vertical guide and clickable nodes */}
          {data.map((pt, idx) => {
            const x = getX(idx);
            const isSelected = selectedBucket === pt.label || hoveredIdx === idx;
            return (
              <g
                key={pt.label}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() =>
                  onSelectBucket(selectedBucket === pt.label ? null : pt.label)
                }
              >
                {/* Invisible hit column */}
                <rect
                  x={x - 24}
                  y={padTop}
                  width={48}
                  height={chartH + 22}
                  fill="transparent"
                />
                {isSelected && (
                  <line
                    x1={x}
                    y1={padTop}
                    x2={x}
                    y2={padTop + chartH}
                    stroke="#0F214D"
                    strokeOpacity="0.25"
                    strokeWidth="1.5"
                  />
                )}
                {showPositif && (
                  <circle
                    cx={x}
                    cy={getY(pt.positif)}
                    r={isSelected ? 5.5 : 3.5}
                    fill="#FFFFFF"
                    stroke="#2563EB"
                    strokeWidth={isSelected ? 3 : 2}
                  />
                )}
                {showNegatif && (
                  <circle
                    cx={x}
                    cy={getY(pt.negatif)}
                    r={isSelected ? 5.5 : 3.5}
                    fill="#FFFFFF"
                    stroke="#DC2626"
                    strokeWidth={isSelected ? 3 : 2}
                  />
                )}
                <text
                  x={x}
                  y={height - 6}
                  textAnchor="middle"
                  className={`text-[11px] font-mono ${
                    isSelected ? 'fill-[#0F214D] font-semibold' : 'fill-slate-500'
                  }`}
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
