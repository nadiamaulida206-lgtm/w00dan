import { ArrowRight, Check, Copy, Layers } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { LayoutMode } from '../types/crisis';

interface IterativeCycleViewProps {
  onActivateLayout: (mode: LayoutMode) => void;
  onNotify: (title: string, detail?: string) => void;
}

export function IterativeCycleView({
  onActivateLayout,
  onNotify,
}: IterativeCycleViewProps) {
  const [activeVersion, setActiveVersion] = useState<'v1' | 'v2'>('v2');
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const promptV1 = 'Buatkan konsep tampilan aplikasi untuk mengelola krisis media sosial.';
  const promptV2 = `Kamu adalah UI/UX designer. Buatkan konsep tampilan halaman utama (dashboard) aplikasi pengelolaan krisis media sosial untuk tim humas sebuah organisasi.

Alur kerja yang harus didukung:
monitoring mention, komentar, dan tren -> deteksi indikasi krisis -> klasifikasi level krisis (rendah/sedang/tinggi) -> eskalasi ke tim krisis jika tinggi -> rilis pernyataan resmi (fakta, empati, tindakan) -> pantau respons publik -> evaluasi dan laporan.

Ketentuan:
- Tampilan desktop web, gaya profesional, palet biru navy & putih dengan glassmorphism
- Wajib ada: grafik sentimen, indikator level krisis berwarna (hijau/kuning/merah), daftar mention terbaru, tombol eskalasi, dan editor draf pernyataan resmi
- Berikan 3 alternatif layout: (A) berbasis dashboard grafik, (B) berbasis daftar/inbox, (C) berbasis alur langkah (stepper)`;

  const handleCopyPrompt = async () => {
    const text = activeVersion === 'v1' ? promptV1 : promptV2;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPrompt(true);
      onNotify('Prompt disalin', `Prompt ${activeVersion.toUpperCase()} siap digunakan.`);
      setTimeout(() => setCopiedPrompt(false), 1800);
    } catch {
      onNotify('Salin manual', 'Pilih teks prompt untuk menyalin.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel rounded-2xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-[#0B1530]">
            Dokumentasi Siklus Iteratif & 3 Alternatif Konsep
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Rencana, Eksekusi, Evaluasi, dan Perbaikan (Prompt V1 ke Prompt V2) beserta implementasi langsung 3 konsep tampilan.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#E8EEF8] shrink-0">
          <button
            type="button"
            onClick={() => setActiveVersion('v1')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeVersion === 'v1'
                ? 'bg-[#0F214D] text-white'
                : 'text-[#0B1530]/75 hover:text-[#0B1530]'
            }`}
          >
            Prompt Awal (V1)
          </button>
          <button
            type="button"
            onClick={() => setActiveVersion('v2')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeVersion === 'v2'
                ? 'bg-[#0F214D] text-white'
                : 'text-[#0B1530]/75 hover:text-[#0B1530]'
            }`}
          >
            Prompt Revisi (V2)
          </button>
        </div>
      </div>

      {/* Prompt & Evaluation Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-navy rounded-2xl p-6 text-white space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-display font-bold">
              {activeVersion === 'v1' ? '1. Prompt Awal (Versi 1)' : '2. Prompt Revisi (Versi 2)'}
            </h3>
            <motion.button
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={handleCopyPrompt}
              className="px-3 py-1.5 rounded-lg text-xs font-medium glass-navy-soft text-white hover:bg-white/15 flex items-center gap-1.5 cursor-pointer"
            >
              {copiedPrompt ? (
                <Check className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {copiedPrompt ? 'Tersalin' : 'Salin Prompt'}
            </motion.button>
          </div>

          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-blue-50/95 bg-white/6 p-4 rounded-xl border border-white/10">
            {activeVersion === 'v1' ? promptV1 : promptV2}
          </pre>
        </div>

        <div className="lg:col-span-5 glass-panel rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-display font-bold text-[#0B1530]">
            {activeVersion === 'v1' ? 'Hasil & Evaluasi Versi 1' : 'Hasil & Evaluasi Versi 2'}
          </h3>
          {activeVersion === 'v1' ? (
            <ul className="space-y-3 text-sm text-slate-700">
              <li>01. Masih terlalu umum tanpa menyebutkan peran tim humas maupun target pengguna.</li>
              <li>02. Tidak mengikuti urutan alur kerja flowchart penanganan krisis yang sebenarnya.</li>
              <li>03. Belum ada ketentuan elemen wajib (grafik sentimen, level krisis, eskalasi, editor pernyataan).</li>
            </ul>
          ) : (
            <ul className="space-y-3 text-sm text-[#0B1530]">
              <li>01. Peran dan konteks pengguna (tim humas) sangat jelas sehingga komponen relevan.</li>
              <li>02. Seluruh cabang flowchart masuk ke alur aplikasi dari monitoring hingga evaluasi SOP.</li>
              <li>03. Menghasilkan 3 alternatif tata letak terstruktur yang langsung dapat diuji secara interaktif.</li>
            </ul>
          )}
        </div>
      </div>

      {/* Summary Table */}
      <div className="glass-panel rounded-2xl p-6 overflow-x-auto">
        <h3 className="text-base font-display font-bold text-[#0B1530] mb-4">
          3. Ringkasan Perbandingan Siklus Iteratif
        </h3>
        <table className="w-full text-left text-sm border-collapse min-w-[560px]">
          <thead>
            <tr className="border-b border-[#0B1530]/12 text-xs font-semibold text-slate-500">
              <th className="py-2.5 pr-4">Aspek Evaluasi</th>
              <th className="py-2.5 px-4">Versi 1 (Prompt Awal)</th>
              <th className="py-2.5 pl-4">Versi 2 (Prompt Revisi)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0B1530]/8 text-xs sm:text-sm">
            <tr>
              <td className="py-3 pr-4 font-semibold text-[#0F214D]">Peran & Pengguna</td>
              <td className="py-3 px-4 text-slate-600">Tidak ditentukan (umum)</td>
              <td className="py-3 pl-4 text-[#0B1530] font-medium">UI/UX Designer untuk Tim Humas</td>
            </tr>
            <tr>
              <td className="py-3 pr-4 font-semibold text-[#0F214D]">Alur Kerja Flowchart</td>
              <td className="py-3 px-4 text-slate-600">Tidak berurutan</td>
              <td className="py-3 pl-4 text-[#0B1530] font-medium">Monitoring → Klasifikasi → Eskalasi → Pernyataan → Evaluasi</td>
            </tr>
            <tr>
              <td className="py-3 pr-4 font-semibold text-[#0F214D]">Elemen Wajib</td>
              <td className="py-3 px-4 text-slate-600">Bebas tanpa komponen konkret</td>
              <td className="py-3 pl-4 text-[#0B1530] font-medium">Grafik sentimen, level krisis, eskalasi, editor 3-pilar</td>
            </tr>
            <tr>
              <td className="py-3 pr-4 font-semibold text-[#0F214D]">Format Output</td>
              <td className="py-3 px-4 text-slate-600">Deskripsi acak</td>
              <td className="py-3 pl-4 text-[#0B1530] font-medium">3 Alternatif Layout (A, B, C) siap pakai</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 3 Layout Concepts Launcher */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {(
          [
            {
              mode: 'A' as LayoutMode,
              title: 'Alternatif A · Dashboard Grafik',
              desc: 'Fokus pemantauan makro: indikator level krisis, 4 metrik KPI, grafik sentimen interaktif, daftar mention, dan editor pernyataan resmi.',
              pros: 'Unggul untuk kepala tim humas membaca tren lonjakan krisis secara cepat.',
            },
            {
              mode: 'B' as LayoutMode,
              title: 'Alternatif B · Daftar & Inbox',
              desc: 'Antarmuka split-pane cepat untuk admin media sosial: seleksi massal, filter kanal/sentimen, templat balasan instan, dan tombol eskalasi.',
              pros: 'Unggul untuk eksekusi balasan volume tinggi dengan waktu respons singkat.',
            },
            {
              mode: 'C' as LayoutMode,
              title: 'Alternatif C · Alur Langkah',
              desc: 'Wizard 6 tahap yang mengikuti cabang keputusan flowchart secara disiplin dari deteksi indikasi krisis hingga penerbitan laporan SOP.',
              pros: 'Unggul untuk kepatuhan prosedur saat menangani krisis besar.',
            },
          ]
        ).map((card) => (
          <div
            key={card.mode}
            className="glass-panel rounded-2xl p-6 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-mono text-[#2563EB] font-semibold">
                <Layers className="w-4 h-4" aria-hidden="true" />
                Konsep {card.mode}
              </div>
              <h4 className="text-lg font-display font-bold text-[#0B1530]">{card.title}</h4>
              <p className="text-xs text-slate-600 leading-relaxed">{card.desc}</p>
              <p className="text-xs text-[#0F214D] font-medium pt-1">{card.pros}</p>
            </div>

            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => onActivateLayout(card.mode)}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-[#0F214D] text-white hover:bg-[#162F6E] flex items-center justify-center gap-2 cursor-pointer"
            >
              Coba Layout {card.mode} Sekarang
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </motion.button>
          </div>
        ))}
      </div>
    </div>
  );
}
