import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  RefreshCw,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { TEAM_MEMBERS } from '../data/mockCrisisData';
import {
  CrisisLevel,
  FlowchartStage,
  IncidentCase,
  OfficialStatement,
} from '../types/crisis';
import { AvatarWithFallback } from './AvatarWithFallback';
import { CrisisLevelBadge } from './CrisisLevelBadge';
import { StatementEditor } from './StatementEditor';

interface LayoutCStepperProps {
  incident: IncidentCase;
  onSetStage: (stage: FlowchartStage) => void;
  onChangeLevel: (level: CrisisLevel) => void;
  onLogMonitoringLoop: () => void;
  onActivateEscalation: (directorId: string, note: string) => void;
  onAdminFastResponse: () => void;
  onUpdateStatement: (statement: OfficialStatement) => void;
  onPublishStatement: (statement: OfficialStatement) => void;
  onSaveDraftStatement: (statement: OfficialStatement) => void;
  onLoopUpdateResponse: () => void;
  onCompleteEvaluation: (payload: {
    rootCause: string;
    actionSummary: string;
    lessons: string[];
  }) => void;
  onNotify: (title: string, detail?: string) => void;
}

const STEPS: { id: FlowchartStage; num: string; title: string }[] = [
  { id: 'monitoring', num: '01', title: 'Monitoring & Indikasi' },
  { id: 'klasifikasi', num: '02', title: 'Klasifikasi Level' },
  { id: 'penanganan', num: '03', title: 'Jalur Penanganan' },
  { id: 'pernyataan', num: '04', title: 'Pernyataan Resmi' },
  { id: 'pantau_publik', num: '05', title: 'Pantau Respons Publik' },
  { id: 'evaluasi', num: '06', title: 'Evaluasi & SOP' },
];

export function LayoutCStepper({
  incident,
  onSetStage,
  onChangeLevel,
  onLogMonitoringLoop,
  onActivateEscalation,
  onAdminFastResponse,
  onUpdateStatement,
  onPublishStatement,
  onSaveDraftStatement,
  onLoopUpdateResponse,
  onCompleteEvaluation,
  onNotify,
}: LayoutCStepperProps) {
  const [selectedDirectorId, setSelectedDirectorId] = useState(
    incident.assignedDirectorId || 'tm-3'
  );
  const [escalationNote, setEscalationNote] = useState(
    incident.escalationNote ||
      'Sentimen negatif melonjak tajam. Mohon persetujuan pernyataan resmi dan aktivasi Tim Kritis.'
  );
  const [rootCause, setRootCause] = useState(
    'Gangguan sinkronisasi pada layanan utama memicu keluhan beruntun di X dan TikTok.'
  );
  const [actionSummary, setActionSummary] = useState(
    'Aktivasi respons cepat, publikasi pernyataan 3-pilar (Fakta, Empati, Tindakan), dan pemulihan otomatis.'
  );
  const [lessonsText, setLessonsText] = useState(
    'Percepat deteksi dini di bawah 10 menit.\nSiapkan draf pernyataan cadangan untuk gangguan teknis.\nSertakan tautan pusat bantuan di setiap balasan admin.'
  );

  const activeStepIndex = STEPS.findIndex((s) => s.id === incident.stage);
  const currentStepIdx = activeStepIndex === -1 ? STEPS.length - 1 : activeStepIndex;

  const negativeCount = incident.mentions.filter((m) => m.sentiment === 'negatif').length;
  const totalReach = incident.mentions.reduce((acc, m) => acc + m.reach, 0);

  return (
    <div className="space-y-6">
      {/* Interactive Horizontal Stepper Navigation */}
      <div className="glass-panel rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-display font-bold text-[#0B1530]">
              Alur Penanganan Krisis (Sesuai Flowchart SOP)
            </h2>
            <p className="text-xs text-slate-500">
              Klik tahap mana pun untuk meninjau atau mengeksekusi alur keputusan secara berurutan
            </p>
          </div>
          <CrisisLevelBadge level={incident.level} />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {STEPS.map((step, idx) => {
            const isActive = incident.stage === step.id;
            const isCompleted =
              incident.stage === 'selesai' || idx < currentStepIdx;

            return (
              <button
                key={step.id}
                type="button"
                onClick={() => onSetStage(step.id)}
                className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#0F214D] text-white border-[#0F214D] shadow-md'
                    : isCompleted
                    ? 'bg-blue-50/90 text-[#0F214D] border-blue-200 hover:bg-blue-100/70'
                    : 'bg-white/70 text-slate-600 border-[#0B1530]/10 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                  <span>{step.num}</span>
                  {isCompleted && !isActive && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                  )}
                </div>
                <p className="text-xs font-semibold leading-snug">{step.title}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Stage Execution Card */}
      <motion.div
        key={incident.stage}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="glass-panel rounded-2xl p-6 lg:p-8"
      >
        {incident.stage === 'monitoring' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-[#2563EB] font-semibold mb-1">
                  Tahap 01 · Mention, Komentar, Tren
                </p>
                <h3 className="text-2xl font-display font-bold text-[#0B1530]">
                  Apakah Terdapat Indikasi Krisis?
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                Siklus monitoring dijalankan: {incident.monitoringCycles}x
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-4 border-y border-[#0B1530]/8">
              <div>
                <p className="text-xs text-slate-500">Total Mention Masuk</p>
                <p className="text-2xl font-display font-bold text-[#0B1530] tabular-nums mt-1">
                  {incident.mentions.length} pesan
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Keluhan / Sentimen Negatif</p>
                <p className="text-2xl font-display font-bold text-red-700 tabular-nums mt-1">
                  {negativeCount} terdeteksi
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Total Jangkauan Tren</p>
                <p className="text-2xl font-display font-bold text-[#0B1530] tabular-nums mt-1">
                  {totalReach.toLocaleString('id-ID')}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => onSetStage('klasifikasi')}
                className="px-5 py-3 rounded-xl text-xs font-semibold bg-[#0F214D] text-white hover:bg-[#162F6E] flex items-center gap-2 cursor-pointer"
              >
                Ya, Ada Indikasi Krisis · Lanjut Klasifikasi
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={onLogMonitoringLoop}
                className="px-5 py-3 rounded-xl text-xs font-semibold bg-white border border-[#0B1530]/14 text-[#0B1530] hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                Tidak Ada Indikasi · Lanjut Monitoring
              </motion.button>
            </div>
          </div>
        )}

        {incident.stage === 'klasifikasi' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-mono text-[#2563EB] font-semibold mb-1">
                Tahap 02 · Klasifikasi Level Krisis
              </p>
              <h3 className="text-2xl font-display font-bold text-[#0B1530]">
                Tentukan Tingkat Keparahan Krisis
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Pilihan level menentukan apakah kasus cukup dibalas admin atau harus dieskalasi ke Tim Kritis.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(
                [
                  {
                    id: 'rendah',
                    title: 'Level Rendah (Hijau)',
                    desc: 'Isu minor, pertanyaan teknis ringan, atau salah ketik informasi tanpa kerugian pengguna.',
                  },
                  {
                    id: 'sedang',
                    title: 'Level Sedang (Kuning)',
                    desc: 'Keluhan berulang pada produk/layanan dengan jangkauan menengah yang berpotensi membesar.',
                  },
                  {
                    id: 'tinggi',
                    title: 'Level Tinggi (Merah)',
                    desc: 'Gangguan massal, kerugian finansial pengguna, atau viral negatif berkecepatan tinggi.',
                  },
                ] as const
              ).map((opt) => {
                const selected = incident.level === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeLevel(opt.id)}
                    className={`text-left p-5 rounded-2xl border transition-all cursor-pointer space-y-2.5 ${
                      selected
                        ? 'bg-[#0F214D] text-white border-[#0F214D] shadow-md'
                        : 'bg-white/80 text-[#0B1530] border-[#0B1530]/10 hover:border-[#0F214D]/35'
                    }`}
                  >
                    <CrisisLevelBadge level={opt.id} size="sm" />
                    <h4 className="text-base font-display font-bold">{opt.title}</h4>
                    <p
                      className={`text-xs leading-relaxed ${
                        selected ? 'text-blue-100/85' : 'text-slate-600'
                      }`}
                    >
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => onSetStage('monitoring')}
                className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-600 hover:bg-white flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Kembali ke Monitoring
              </button>

              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => onSetStage('penanganan')}
                className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#0F214D] text-white hover:bg-[#162F6E] flex items-center gap-2 cursor-pointer"
              >
                Lanjut Jalur Penanganan
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </motion.button>
            </div>
          </div>
        )}

        {incident.stage === 'penanganan' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-mono text-[#2563EB] font-semibold mb-1">
                Tahap 03 · Keputusan Flowchart: Krisis Tinggi?
              </p>
              <h3 className="text-2xl font-display font-bold text-[#0B1530]">
                {incident.level === 'tinggi'
                  ? 'Ya — Tim Kritis Aktif & Eskalasi ke Atasan'
                  : 'Tidak — Balas via Admin (Respons Cepat Standar)'}
              </h3>
            </div>

            {incident.level === 'tinggi' ? (
              <div className="glass-navy rounded-2xl p-6 text-white space-y-5">
                <div className="flex items-center gap-2 text-red-300 text-xs font-semibold">
                  <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                  Jalur Eskalasi Prioritas Aktif
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {TEAM_MEMBERS.map((member) => {
                    const selected = selectedDirectorId === member.id;
                    return (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => setSelectedDirectorId(member.id)}
                        className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                          selected
                            ? 'bg-white text-[#0B1530] border-white'
                            : 'glass-navy-soft text-white hover:bg-white/15'
                        }`}
                      >
                        <AvatarWithFallback src={member.avatar} name={member.name} />
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{member.name}</p>
                          <p
                            className={`text-[11px] truncate ${
                              selected ? 'text-slate-600' : 'text-blue-200/80'
                            }`}
                          >
                            {member.role}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label className="block text-xs font-medium text-blue-200 mb-1.5">
                    Catatan Eskalasi untuk Pimpinan
                  </label>
                  <textarea
                    rows={2}
                    value={escalationNote}
                    onChange={(e) => setEscalationNote(e.target.value)}
                    className="w-full rounded-xl bg-white/10 border border-white/20 px-3.5 py-2.5 text-sm text-white placeholder:text-blue-200/50 focus:outline-none focus:ring-2 focus:ring-white/30"
                  />
                </div>

                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => {
                    onActivateEscalation(selectedDirectorId, escalationNote);
                    onSetStage('pernyataan');
                  }}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-white text-[#0B1838] hover:bg-blue-50 flex items-center gap-2 cursor-pointer"
                >
                  <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                  Kirim Eskalasi & Lanjut Susun Pernyataan Resmi
                </motion.button>
              </div>
            ) : (
              <div className="p-6 rounded-2xl bg-[#E8EEF8]/70 border border-[#0B1530]/10 space-y-4">
                <div className="flex items-center gap-2 text-[#0F214D] text-sm font-semibold">
                  <UserCheck className="w-4 h-4" aria-hidden="true" />
                  Penanganan Standar Admin Media Sosial
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Karena level krisis berada pada kategori <strong>{incident.level}</strong>, tim admin media sosial dapat langsung membalas mention terdampak menggunakan respons cepat standar sebelum merilis pernyataan resmi terpadu.
                </p>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => {
                    onAdminFastResponse();
                    onSetStage('pernyataan');
                  }}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#0F214D] text-white hover:bg-[#162F6E] flex items-center gap-2 cursor-pointer"
                >
                  Kirim Respons Cepat Admin & Lanjut Pernyataan
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </motion.button>
              </div>
            )}

            <div className="flex justify-start">
              <button
                type="button"
                onClick={() => onSetStage('klasifikasi')}
                className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-white flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Ubah Klasifikasi Level
              </button>
            </div>
          </div>
        )}

        {incident.stage === 'pernyataan' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-mono text-[#2563EB] font-semibold mb-1">
                  Tahap 04 · Rilis Pernyataan Resmi
                </p>
                <h3 className="text-2xl font-display font-bold text-[#0B1530]">
                  Publikasikan Sikap Resmi Organisasi
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onSetStage('penanganan')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-white flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                Kembali
              </button>
            </div>

            <StatementEditor
              statement={incident.statement}
              crisisLevel={incident.level}
              incidentTitle={incident.title}
              onUpdate={onUpdateStatement}
              onPublish={(stmt) => {
                onPublishStatement(stmt);
                onSetStage('pantau_publik');
              }}
              onSaveDraft={onSaveDraftStatement}
              onNotify={onNotify}
            />
          </div>
        )}

        {incident.stage === 'pantau_publik' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-[#2563EB] font-semibold mb-1">
                  Tahap 05 · Pantau Respons Publik (Sentimen & Jangkauan)
                </p>
                <h3 className="text-2xl font-display font-bold text-[#0B1530]">
                  Apakah Krisis Sudah Mereda?
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                Iterasi pembaruan respons: {incident.responseIterations}x
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-[#0B1530]/[0.03] border border-[#0B1530]/8 space-y-2">
              <p className="text-xs font-semibold text-[#0F214D]">
                Status Pernyataan Resmi Terakhir
              </p>
              <p className="text-sm text-[#0B1530]">
                {incident.statement.publishedAt
                  ? `Telah dirilis pada ${incident.statement.publishedAt} di ${incident.statement.channels.join(', ')}.`
                  : 'Pernyataan resmi belum diterbitkan. Disarankan merilis pernyataan terlebih dahulu.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => onSetStage('evaluasi')}
                className="px-5 py-3 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Ya, Krisis Mereda · Lanjut Evaluasi & Laporan
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => {
                  onLoopUpdateResponse();
                  onSetStage('pernyataan');
                }}
                className="px-5 py-3 rounded-xl text-xs font-semibold bg-amber-500 text-slate-950 hover:bg-amber-400 flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                Belum Mereda · Perbarui Respons & Kembali Memantau
              </motion.button>
            </div>
          </div>
        )}

        {(incident.stage === 'evaluasi' || incident.stage === 'selesai') && (
          <div className="space-y-5">
            <div>
              <p className="text-xs font-mono text-[#2563EB] font-semibold mb-1">
                Tahap 06 · Evaluasi & Pelajaran untuk SOP
              </p>
              <h3 className="text-2xl font-display font-bold text-[#0B1530]">
                {incident.stage === 'selesai'
                  ? 'Krisis Selesai & Laporan SOP Telah Diarsipkan'
                  : 'Catat Evaluasi Akhir & Pelajaran SOP'}
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F214D] mb-1.5">
                  Akar Masalah Krisis
                </label>
                <textarea
                  rows={3}
                  value={rootCause}
                  onChange={(e) => setRootCause(e.target.value)}
                  className="w-full rounded-xl border border-[#0B1530]/12 bg-white px-3.5 py-2.5 text-sm text-[#0B1530] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F214D] mb-1.5">
                  Ringkasan Tindakan Tim
                </label>
                <textarea
                  rows={3}
                  value={actionSummary}
                  onChange={(e) => setActionSummary(e.target.value)}
                  className="w-full rounded-xl border border-[#0B1530]/12 bg-white px-3.5 py-2.5 text-sm text-[#0B1530] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F214D] mb-1.5">
                Poin Pelajaran untuk SOP (1 baris per poin)
              </label>
              <textarea
                rows={3}
                value={lessonsText}
                onChange={(e) => setLessonsText(e.target.value)}
                className="w-full rounded-xl border border-[#0B1530]/12 bg-white px-3.5 py-2.5 text-sm text-[#0B1530] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onSetStage('pantau_publik')}
                className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-600 hover:bg-white flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Kembali Pantau Publik
              </button>

              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() =>
                  onCompleteEvaluation({
                    rootCause,
                    actionSummary,
                    lessons: lessonsText
                      .split('\n')
                      .map((l) => l.trim())
                      .filter(Boolean),
                  })
                }
                className="px-5 py-3 rounded-xl text-xs font-semibold bg-[#0F214D] text-white hover:bg-[#162F6E] flex items-center gap-2 cursor-pointer"
              >
                <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                Simpan & Terbitkan Laporan SOP (END)
              </motion.button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
