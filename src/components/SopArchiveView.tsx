import { Check, Copy, Download, FileText, Plus, Search } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { CrisisLevel, SopReport } from '../types/crisis';
import { CrisisLevelBadge } from './CrisisLevelBadge';

interface SopArchiveViewProps {
  reports: SopReport[];
  onAddSop: (report: SopReport) => void;
  onNotify: (title: string, detail?: string) => void;
}

export function SopArchiveView({
  reports,
  onAddSop,
  onNotify,
}: SopArchiveViewProps) {
  const [selectedId, setSelectedId] = useState<string>(reports[0]?.id ?? '');
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<'semua' | CrisisLevel>('semua');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newRootCause, setNewRootCause] = useState('');
  const [newAction, setNewAction] = useState('');
  const [newLesson, setNewLesson] = useState('');
  const [newLevel, setNewLevel] = useState<CrisisLevel>('sedang');

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (levelFilter !== 'semua' && r.peakLevel !== levelFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          r.incidentTitle.toLowerCase().includes(q) ||
          r.rootCause.toLowerCase().includes(q) ||
          r.lessonsLearned.some((l) => l.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [reports, levelFilter, search]);

  const activeReport =
    filteredReports.find((r) => r.id === selectedId) ?? filteredReports[0] ?? null;

  const formatReportText = (r: SopReport) => {
    return `LAPORAN EVALUASI & SOP KRISIS MEDIA SOSIAL\nJudul: ${r.incidentTitle}\nTanggal: ${r.date}\nLevel Puncak: ${r.peakLevel.toUpperCase()}\nDurasi Penanganan: ${r.durationHours} jam\nTotal Mention: ${r.totalMentions}\n\nAkar Masalah:\n${r.rootCause}\n\nRingkasan Tindakan:\n${r.actionSummary}\n\nPelajaran untuk SOP:\n${r.lessonsLearned.map((l, i) => `${i + 1}. ${l}`).join('\n')}\n\nDisusun oleh: ${r.authorName}`;
  };

  const handleCopy = async (r: SopReport) => {
    try {
      await navigator.clipboard.writeText(formatReportText(r));
      setCopiedId(r.id);
      onNotify('Laporan SOP disalin', r.incidentTitle);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      onNotify('Salin gagal', 'Silakan ekspor sebagai berkas teks.');
    }
  };

  const handleDownload = (r: SopReport) => {
    const blob = new Blob([formatReportText(r)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SOP-${r.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify('Berkas SOP diunduh', `SOP-${r.id}.txt`);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newRootCause.trim()) return;
    const created: SopReport = {
      id: `sop-${Date.now().toString().slice(-4)}`,
      incidentTitle: newTitle.trim(),
      date: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      peakLevel: newLevel,
      durationHours: 4,
      totalMentions: 120,
      rootCause: newRootCause.trim(),
      actionSummary:
        newAction.trim() || 'Penanganan cepat lintas tim humas dan publikasi pernyataan resmi.',
      lessonsLearned: newLesson
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      authorName: 'Nadia Maulida',
    };
    onAddSop(created);
    setSelectedId(created.id);
    setShowNewForm(false);
    setNewTitle('');
    setNewRootCause('');
    setNewAction('');
    setNewLesson('');
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-[#0B1530]">
            Arsip Evaluasi & Pelajaran SOP
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Dokumentasi hasil akhir flowchart untuk meningkatkan kecepatan respons krisis berikutnya.
          </p>
        </div>

        <motion.button
          whileTap={{ scale: 0.97 }}
          type="button"
          onClick={() => setShowNewForm((v) => !v)}
          className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#0F214D] text-white hover:bg-[#162F6E] flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          {showNewForm ? 'Tutup Formulir' : 'Catat Laporan SOP Baru'}
        </motion.button>
      </div>

      {showNewForm && (
        <form onSubmit={handleCreate} className="glass-panel rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-display font-bold text-[#0B1530]">
            Tambah Catatan Evaluasi SOP
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#0F214D] mb-1">
                Judul Insiden
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Contoh: Gangguan Login Aplikasi Pasca Pembaruan"
                className="w-full rounded-xl border border-[#0B1530]/12 bg-white px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F214D] mb-1">
                Level Puncak
              </label>
              <select
                value={newLevel}
                onChange={(e) => setNewLevel(e.target.value as CrisisLevel)}
                className="w-full rounded-xl border border-[#0B1530]/12 bg-white px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
              >
                <option value="rendah">Rendah</option>
                <option value="sedang">Sedang</option>
                <option value="tinggi">Tinggi</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F214D] mb-1">
                Akar Masalah
              </label>
              <textarea
                rows={2}
                required
                value={newRootCause}
                onChange={(e) => setNewRootCause(e.target.value)}
                className="w-full rounded-xl border border-[#0B1530]/12 bg-white px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F214D] mb-1">
                Ringkasan Tindakan
              </label>
              <textarea
                rows={2}
                value={newAction}
                onChange={(e) => setNewAction(e.target.value)}
                className="w-full rounded-xl border border-[#0B1530]/12 bg-white px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F214D] mb-1">
              Pelajaran untuk SOP (1 baris per poin)
            </label>
            <textarea
              rows={2}
              value={newLesson}
              onChange={(e) => setNewLesson(e.target.value)}
              placeholder="Contoh: Siapkan FAQ darurat sebelum rilis fitur besar"
              className="w-full rounded-xl border border-[#0B1530]/12 bg-white px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-white cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#0F214D] text-white hover:bg-[#162F6E] cursor-pointer"
            >
              Simpan ke Arsip
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Archive List */}
        <div className="lg:col-span-5 glass-panel rounded-2xl p-5 space-y-4">
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari arsip laporan atau pelajaran SOP..."
              className="w-full rounded-xl border border-[#0B1530]/10 bg-white/90 pl-9 pr-3 py-2 text-xs text-[#0B1530] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['semua', 'rendah', 'sedang', 'tinggi'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                  levelFilter === lvl
                    ? 'bg-[#0F214D] text-white'
                    : 'bg-[#E8EEF8] text-[#0F214D]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <div className="divide-y divide-[#0B1530]/8">
            {filteredReports.length === 0 ? (
              <p className="py-10 text-center text-xs text-slate-500">
                Belum ada laporan yang sesuai.
              </p>
            ) : (
              filteredReports.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedId(r.id)}
                  className={`w-full text-left py-3.5 px-3 rounded-xl transition-colors cursor-pointer my-0.5 ${
                    activeReport?.id === r.id
                      ? 'bg-[#0F214D]/[0.06]'
                      : 'hover:bg-white/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-mono text-slate-500">{r.date}</span>
                    <CrisisLevelBadge level={r.peakLevel} size="sm" />
                  </div>
                  <p className="text-sm font-semibold text-[#0B1530]">{r.incidentTitle}</p>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-1">{r.rootCause}</p>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right Detail Reader */}
        <div className="lg:col-span-7 glass-panel rounded-2xl p-6">
          {!activeReport ? (
            <div className="py-16 text-center text-sm text-slate-500">
              Pilih laporan di sebelah kiri untuk membaca evaluasi lengkap.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-4 border-b border-[#0B1530]/8">
                <div className="space-y-2">
                  <CrisisLevelBadge level={activeReport.peakLevel} />
                  <h3 className="text-xl font-display font-bold text-[#0B1530]">
                    {activeReport.incidentTitle}
                  </h3>
                  <p className="text-xs text-slate-500 font-mono tabular-nums">
                    {activeReport.date} · Durasi {activeReport.durationHours} jam ·{' '}
                    {activeReport.totalMentions} mention · Penulis: {activeReport.authorName}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={() => handleCopy(activeReport)}
                    className="px-3 py-2 rounded-xl text-xs font-medium bg-white border border-[#0B1530]/12 text-[#0B1530] hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {copiedId === activeReport.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {copiedId === activeReport.id ? 'Tersalin' : 'Salin'}
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={() => handleDownload(activeReport)}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#0F214D] text-white hover:bg-[#162F6E] flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    Unduh .TXT
                  </motion.button>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-semibold text-[#0F214D] mb-1">Akar Masalah</h4>
                  <p className="text-sm text-[#0B1530]/90 leading-relaxed">
                    {activeReport.rootCause}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-[#0F214D] mb-1">
                    Ringkasan Tindakan Tim
                  </h4>
                  <p className="text-sm text-[#0B1530]/90 leading-relaxed">
                    {activeReport.actionSummary}
                  </p>
                </div>

                <div className="pt-2">
                  <h4 className="text-xs font-semibold text-[#0F214D] mb-2.5 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                    Pelajaran untuk SOP Organisasi
                  </h4>
                  <ul className="space-y-2">
                    {activeReport.lessonsLearned.map((lesson, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-[#0B1530]/90"
                      >
                        <span className="font-mono text-xs font-bold text-[#2563EB] mt-0.5">
                          0{idx + 1}.
                        </span>
                        <span>{lesson}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
