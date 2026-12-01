import { ShieldAlert, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { TEAM_MEMBERS } from '../data/mockCrisisData';
import { IncidentCase } from '../types/crisis';
import { AvatarWithFallback } from './AvatarWithFallback';

interface EscalationModalProps {
  incident: IncidentCase;
  onClose: () => void;
  onConfirmEscalation: (directorId: string, note: string) => void;
}

export function EscalationModal({
  incident,
  onClose,
  onConfirmEscalation,
}: EscalationModalProps) {
  const [directorId, setDirectorId] = useState(incident.assignedDirectorId || 'tm-3');
  const [note, setNote] = useState(
    incident.escalationNote ||
      'Mohon arahan dan persetujuan rilis pernyataan resmi 3-pilar akibat lonjakan sentimen negatif.'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmEscalation(directorId, note.trim());
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1530]/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="esc-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.16 }}
        className="glass-navy rounded-2xl w-full max-w-lg p-6 text-white space-y-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-red-300 mb-1">
              <ShieldAlert className="w-4 h-4" aria-hidden="true" />
              Aktivasi Tim Kritis
            </div>
            <h3 id="esc-modal-title" className="text-lg font-display font-bold">
              Eskalasi Kasus ke Pimpinan
            </h3>
            <p className="text-xs text-blue-200/80 mt-0.5">{incident.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal eskalasi"
            className="p-2 rounded-lg text-blue-200 hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-blue-100">
              Pilih Penanggung Jawab Eskalasi
            </label>
            <div className="space-y-2">
              {TEAM_MEMBERS.map((m) => {
                const selected = directorId === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setDirectorId(m.id)}
                    className={`w-full p-3 rounded-xl border flex items-center justify-between gap-3 text-left transition-all cursor-pointer ${
                      selected
                        ? 'bg-white text-[#0B1530] border-white'
                        : 'glass-navy-soft text-white hover:bg-white/15'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <AvatarWithFallback src={m.avatar} name={m.name} />
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate">{m.name}</p>
                        <p
                          className={`text-[11px] truncate ${
                            selected ? 'text-slate-600' : 'text-blue-200/80'
                          }`}
                        >
                          {m.role}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-mono shrink-0 ${
                        selected ? 'text-[#2563EB] font-semibold' : 'text-blue-200/75'
                      }`}
                    >
                      {m.availability}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-blue-100 mb-1.5">
              Ringkasan Eskalasi
            </label>
            <textarea
              rows={3}
              required
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-xl bg-white/10 border border-white/20 px-3.5 py-2.5 text-sm text-white placeholder:text-blue-200/50 focus:outline-none focus:ring-2 focus:ring-white/30"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-blue-100 hover:bg-white/10 cursor-pointer"
            >
              Batal
            </button>
            <motion.button
              whileTap={{ scale: 0.97 }}
              type="submit"
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white text-[#0B1838] hover:bg-blue-50 cursor-pointer"
            >
              Aktifkan Tim Kritis & Kirim
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
