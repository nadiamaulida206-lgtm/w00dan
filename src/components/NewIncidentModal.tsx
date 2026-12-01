import { Plus, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { CrisisLevel, IncidentCase } from '../types/crisis';

interface NewIncidentModalProps {
  onClose: () => void;
  onCreate: (incident: IncidentCase) => void;
}

export function NewIncidentModal({ onClose, onCreate }: NewIncidentModalProps) {
  const [title, setTitle] = useState('');
  const [topicTag, setTopicTag] = useState('Layanan Publik');
  const [level, setLevel] = useState<CrisisLevel>('sedang');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newInc: IncidentCase = {
      id: `inc-${Date.now().toString().slice(-4)}`,
      title: title.trim(),
      topicTag: topicTag.trim() || 'Umum',
      startedAt: 'Baru saja · Hari ini',
      level,
      indicationDetected: true,
      stage: 'monitoring',
      escalatedToDirector: false,
      assignedDirectorId: 'tm-3',
      escalationNote: '',
      monitoringCycles: 1,
      responseIterations: 0,
      avgResponseMinutes: 10,
      statement: {
        fakta: '',
        empati: '',
        tindakan: '',
        channels: ['X', 'Instagram'],
        isDraftSaved: false,
      },
      mentions: [
        {
          id: `m-${Date.now()}`,
          authorName: 'Pengguna Pelapor',
          handle: '@pelapor_aktif',
          platform: 'X',
          content: `Terpantau keluhan awal terkait: ${title.trim()}. Mohon tindak lanjut dari tim resmi.`,
          timestamp: 'Baru saja',
          timeBucket: '11:00',
          reach: level === 'tinggi' ? 45000 : level === 'sedang' ? 12000 : 2500,
          likes: 42,
          shares: 11,
          sentiment: 'negatif',
          suggestedLevel: level,
          status: 'baru',
          assignedTo: 'tm-2',
          replies: [],
        },
      ],
      sentimentSeries: {
        '6j': [
          { label: '08:00', positif: 70, netral: 22, negatif: 8, reach: 5000 },
          { label: '09:00', positif: 65, netral: 24, negatif: 11, reach: 6200 },
          { label: '09:30', positif: 58, netral: 25, negatif: 17, reach: 8400 },
          { label: '10:00', positif: 50, netral: 26, negatif: 24, reach: 12000 },
          { label: '10:30', positif: 44, netral: 24, negatif: 32, reach: 18500 },
          { label: '11:00', positif: 38, netral: 24, negatif: 38, reach: 24500 },
        ],
        '24j': [
          { label: '16:00', positif: 74, netral: 20, negatif: 6, reach: 4500 },
          { label: '20:00', positif: 72, netral: 21, negatif: 7, reach: 5200 },
          { label: '00:00', positif: 70, netral: 22, negatif: 8, reach: 4100 },
          { label: '04:00', positif: 68, netral: 23, negatif: 9, reach: 4800 },
          { label: '08:00', positif: 55, netral: 25, negatif: 20, reach: 14000 },
          { label: '11:00', positif: 38, netral: 24, negatif: 38, reach: 24500 },
        ],
        '7h': [
          { label: 'Sen', positif: 75, netral: 19, negatif: 6, reach: 12000 },
          { label: 'Sel', positif: 73, netral: 20, negatif: 7, reach: 13500 },
          { label: 'Rab', positif: 74, netral: 20, negatif: 6, reach: 12900 },
          { label: 'Kam', positif: 71, netral: 22, negatif: 7, reach: 14200 },
          { label: 'Jum', positif: 70, netral: 21, negatif: 9, reach: 15100 },
          { label: 'Sab', positif: 62, netral: 23, negatif: 15, reach: 17800 },
          { label: 'Min', positif: 38, netral: 24, negatif: 38, reach: 24500 },
        ],
      },
    };

    onCreate(newInc);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1530]/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-inc-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.16 }}
        className="glass-panel-strong rounded-2xl w-full max-w-md p-6 space-y-5"
      >
        <div className="flex items-center justify-between">
          <h3 id="new-inc-title" className="text-lg font-display font-bold text-[#0B1530]">
            Buat Kasus Krisis Baru
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0F214D] mb-1">
              Judul Isu / Krisis
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Kebocoran Data Pelanggan di Forum Publik"
              className="w-full rounded-xl border border-[#0B1530]/12 bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F214D] mb-1">
                Kategori Topik
              </label>
              <input
                type="text"
                value={topicTag}
                onChange={(e) => setTopicTag(e.target.value)}
                className="w-full rounded-xl border border-[#0B1530]/12 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F214D] mb-1">
                Level Awal
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as CrisisLevel)}
                className="w-full rounded-xl border border-[#0B1530]/12 bg-white px-3 py-2 text-sm"
              >
                <option value="rendah">Rendah</option>
                <option value="sedang">Sedang</option>
                <option value="tinggi">Tinggi</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Batal
            </button>
            <motion.button
              whileTap={{ scale: 0.97 }}
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#0F214D] text-white hover:bg-[#162F6E] flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Mulai Pantau Kasus
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
