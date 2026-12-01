import { Check, Copy, Eye, Send, Sparkles, Save } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { CrisisLevel, OfficialStatement, Platform } from '../types/crisis';

interface StatementEditorProps {
  statement: OfficialStatement;
  crisisLevel: CrisisLevel;
  incidentTitle: string;
  onUpdate: (updated: OfficialStatement) => void;
  onPublish: (statement: OfficialStatement) => void;
  onSaveDraft: (statement: OfficialStatement) => void;
  onNotify: (title: string, detail?: string) => void;
}

const PLATFORMS: Platform[] = ['X', 'Instagram', 'TikTok', 'Threads'];

const TEMPLATES_BY_LEVEL: Record<
  CrisisLevel,
  { fakta: string; empati: string; tindakan: string }
> = {
  rendah: {
    fakta: 'Kami menemukan ketidaksesuaian informasi jadwal pada unggahan sebelumnya yang telah segera diperbaiki.',
    empati: 'Terima kasih atas perhatian teman-teman yang cepat mengingatkan kami agar informasi tetap akurat.',
    tindakan: 'Informasi resmi terbaru telah diperbarui di seluruh kanal dan seluruh peserta tetap terlayani normal.',
  },
  sedang: {
    fakta: 'Kami menerima sejumlah laporan kendala dari sebagian pengguna terkait batch layanan/produk terbaru.',
    empati: 'Kami memohon maaf atas ketidaknyamanan yang dialami dan sangat menghargai setiap masukan yang masuk.',
    tindakan: 'Tim operasional kami telah membuka jalur verifikasi cepat dan penggantian gratis tanpa biaya tambahan.',
  },
  tinggi: {
    fakta: 'Terjadi gangguan teknis sistemik pada layanan utama yang berdampak langsung terhadap transaksi pengguna.',
    empati: 'Kami memahami kekhawatiran pengguna dan menyampaikan permohonan maaf sebesar-besarnya atas situasi ini.',
    tindakan: 'Tim Kritis Aktif telah mengisolasi akar masalah, memulihkan layanan bertahap, dan menjamin pemulihan hak pengguna dalam 1x24 jam.',
  },
};

export function StatementEditor({
  statement,
  crisisLevel,
  incidentTitle,
  onUpdate,
  onPublish,
  onSaveDraft,
  onNotify,
}: StatementEditorProps) {
  const [showPreview, setShowPreview] = useState(true);
  const [copied, setCopied] = useState(false);

  const toggleChannel = (channel: Platform) => {
    const exists = statement.channels.includes(channel);
    const nextChannels = exists
      ? statement.channels.filter((c) => c !== channel)
      : [...statement.channels, channel];
    onUpdate({
      ...statement,
      channels: nextChannels.length > 0 ? nextChannels : [channel],
    });
  };

  const fullText = `[PERNYATAAN RESMI]\n${incidentTitle}\n\nFakta: ${statement.fakta}\n\nEmpati: ${statement.empati}\n\nTindakan: ${statement.tindakan}`;
  const charCount = `${statement.fakta} ${statement.empati} ${statement.tindakan}`.trim().length;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      onNotify('Draf disalin ke papan klip', 'Siap ditempel ke kanal publikasi.');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('Salin teks manual', 'Pilih teks pada pratinjau untuk menyalin.');
    }
  };

  const handleApplyTemplate = () => {
    const tpl = TEMPLATES_BY_LEVEL[crisisLevel];
    onUpdate({
      ...statement,
      fakta: tpl.fakta,
      empati: tpl.empati,
      tindakan: tpl.tindakan,
      isDraftSaved: false,
    });
    onNotify('Templat 3-Pilar diterapkan', `Disesuaikan untuk level krisis ${crisisLevel}.`);
  };

  return (
    <div className="glass-panel rounded-2xl p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div>
          <h3 className="text-lg font-semibold text-[#0B1530] tracking-tight">
            Editor Draf Pernyataan Resmi
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Struktur wajib sesuai SOP: Fakta, Empati, dan Tindakan Nyata
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={handleApplyTemplate}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#E8EEF8] text-[#0F214D] hover:bg-[#DCE6F7] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Isi Templat SOP
          </motion.button>
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[#0B1530]/12 bg-white/80 text-[#0B1530] hover:bg-white transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            {showPreview ? 'Tutup Pratinjau' : 'Lihat Pratinjau'}
          </motion.button>
        </div>
      </div>

      <div className={`grid gap-6 ${showPreview ? 'grid-cols-1 xl:grid-cols-12' : 'grid-cols-1'}`}>
        {/* Form Inputs */}
        <div className={`${showPreview ? 'xl:col-span-7' : ''} space-y-4`}>
          <div>
            <label className="block text-xs font-semibold text-[#0F214D] mb-1.5">
              01. Fakta Kejadian
            </label>
            <textarea
              rows={2}
              value={statement.fakta}
              onChange={(e) =>
                onUpdate({ ...statement, fakta: e.target.value, isDraftSaved: false })
              }
              placeholder="Jelaskan kronologi singkat dan fakta objektif yang terverifikasi..."
              className="w-full rounded-xl border border-[#0B1530]/12 bg-white/90 px-3.5 py-2.5 text-sm text-[#0B1530] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB] transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F214D] mb-1.5">
              02. Empati & Permohonan Maaf
            </label>
            <textarea
              rows={2}
              value={statement.empati}
              onChange={(e) =>
                onUpdate({ ...statement, empati: e.target.value, isDraftSaved: false })
              }
              placeholder="Sampaikan empati tulus terhadap pihak atau pengguna yang terdampak..."
              className="w-full rounded-xl border border-[#0B1530]/12 bg-white/90 px-3.5 py-2.5 text-sm text-[#0B1530] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB] transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F214D] mb-1.5">
              03. Tindakan Perbaikan & Kompensasi
            </label>
            <textarea
              rows={2}
              value={statement.tindakan}
              onChange={(e) =>
                onUpdate({ ...statement, tindakan: e.target.value, isDraftSaved: false })
              }
              placeholder="Sebutkan langkah konkret, estimasi waktu, dan kanal bantuan..."
              className="w-full rounded-xl border border-[#0B1530]/12 bg-white/90 px-3.5 py-2.5 text-sm text-[#0B1530] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB] transition-all"
            />
          </div>

          {/* Channel toggles */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500">Kanal Rilis:</span>
              {PLATFORMS.map((pl) => {
                const active = statement.channels.includes(pl);
                return (
                  <button
                    key={pl}
                    type="button"
                    onClick={() => toggleChannel(pl)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
                      active
                        ? 'bg-[#0F214D] text-white border-[#0F214D]'
                        : 'bg-white/70 text-slate-600 border-[#0B1530]/10 hover:border-[#0F214D]/30'
                    }`}
                  >
                    {pl}
                  </button>
                );
              })}
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {charCount} karakter
            </span>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => onPublish(statement)}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#0F214D] hover:bg-[#162F6E] text-white shadow-sm transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              {statement.publishedAt ? 'Perbarui Pernyataan Resmi' : 'Rilis Pernyataan Resmi'}
            </motion.button>

            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => onSaveDraft(statement)}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white border border-[#0B1530]/14 text-[#0B1530] hover:bg-slate-50 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              Simpan Draf
            </motion.button>

            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={handleCopy}
              className="px-3.5 py-2.5 rounded-xl text-xs font-medium bg-white/70 border border-[#0B1530]/10 text-slate-700 hover:bg-white transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {copied ? 'Tersalin' : 'Salin Teks'}
            </motion.button>
          </div>
        </div>

        {/* Live Navy Glass Preview */}
        {showPreview && (
          <div className="xl:col-span-5">
            <div className="glass-navy rounded-2xl p-5 text-white h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-white/15">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-white text-[#0B1838] font-display font-bold text-xs flex items-center justify-center shrink-0">
                      SG
                    </div>
                    <div>
                      <p className="text-sm font-semibold leading-tight">Pernyataan Resmi</p>
                      <p className="text-[11px] text-blue-200/80">
                        {statement.channels.join(' · ')}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-blue-200/90">
                    {statement.publishedAt ? `Terbit: ${statement.publishedAt}` : statement.isDraftSaved ? 'Draf tersimpan' : 'Pratinjau langsung'}
                  </span>
                </div>

                <div className="space-y-3 text-xs leading-relaxed text-blue-50/95">
                  <div>
                    <p className="text-[11px] font-semibold text-blue-300 mb-0.5">Fakta</p>
                    <p>{statement.fakta || 'Belum ada ringkasan fakta.'}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-blue-300 mb-0.5">Empati</p>
                    <p>{statement.empati || 'Belum ada pernyataan empati.'}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-blue-300 mb-0.5">Tindakan</p>
                    <p>{statement.tindakan || 'Belum ada rencana tindakan.'}</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-5 border-t border-white/12 flex items-center justify-between text-[11px] text-blue-200/75">
                <span>Tim Humas Terverifikasi</span>
                <span className="font-mono">{incidentTitle.slice(0, 24)}...</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
