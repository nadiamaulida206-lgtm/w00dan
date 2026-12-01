import { ArrowDown, ArrowRight, Play, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { FlowchartStage, IncidentCase } from '../types/crisis';

interface FlowchartViewProps {
  incident: IncidentCase;
  onJumpToStage: (stage: FlowchartStage) => void;
  onResetFlow: () => void;
}

interface NodeMeta {
  id: string;
  label: string;
  sublabel: string;
  shape: 'oval' | 'parallelogram' | 'diamond' | 'rect';
  stage: FlowchartStage;
  description: string;
}

const FLOW_NODES: Record<string, NodeMeta> = {
  start: {
    id: 'start',
    label: 'START',
    sublabel: 'Pemantauan Aktif',
    shape: 'oval',
    stage: 'monitoring',
    description: 'Sistem mulai memantau percakapan media sosial secara berkelanjutan.',
  },
  mention: {
    id: 'mention',
    label: 'Mention Sentimen',
    sublabel: 'Mention, Komentar, Tren',
    shape: 'parallelogram',
    stage: 'monitoring',
    description: 'Mengumpulkan data masuk dari X, TikTok, Instagram, dan Threads beserta jangkauannya.',
  },
  indikasi: {
    id: 'indikasi',
    label: 'Indikasi krisis?',
    sublabel: 'Keputusan Deteksi',
    shape: 'diamond',
    stage: 'monitoring',
    description: 'Menilai apakah lonjakan komentar negatif melampaui ambang batas normal.',
  },
  lanjut: {
    id: 'lanjut',
    label: 'Lanjut monitoring',
    sublabel: 'Jika Tidak Ada Krisis',
    shape: 'rect',
    stage: 'monitoring',
    description: 'Jika tidak ada indikasi krisis, siklus kembali memantau mention terbaru.',
  },
  klasifikasi: {
    id: 'klasifikasi',
    label: 'Klasifikasi level krisis',
    sublabel: 'Rendah / Sedang / Tinggi',
    shape: 'parallelogram',
    stage: 'klasifikasi',
    description: 'Menentukan kategori krisis berdasarkan dampak pengguna dan kecepatan viral.',
  },
  krisis_tinggi: {
    id: 'krisis_tinggi',
    label: 'Krisis tinggi?',
    sublabel: 'Cabang Eskalasi',
    shape: 'diamond',
    stage: 'penanganan',
    description: 'Memilih jalur penanganan: eskalasi pimpinan atau respons standar admin.',
  },
  tim_kritis: {
    id: 'tim_kritis',
    label: 'Tim Kritis Aktif',
    sublabel: 'Ya · Eskalasi ke atasan',
    shape: 'rect',
    stage: 'penanganan',
    description: 'Direktur Krisis & Tim Humas mengambil alih komando untuk kasus berisiko tinggi.',
  },
  balas_admin: {
    id: 'balas_admin',
    label: 'Balas via admin',
    sublabel: 'Tidak · Respons cepat standar',
    shape: 'rect',
    stage: 'penanganan',
    description: 'Admin media sosial menjawab keluhan menggunakan templat respons cepat terverifikasi.',
  },
  rilis: {
    id: 'rilis',
    label: 'Rilis pernyataan resmi',
    sublabel: 'Fakta, empati, tindakan',
    shape: 'parallelogram',
    stage: 'pernyataan',
    description: 'Menyusun dan menerbitkan klarifikasi resmi berstruktur 3-pilar di kanal utama.',
  },
  pantau: {
    id: 'pantau',
    label: 'Pantau Respons Publik',
    sublabel: 'Sentimen dan Jangkauan',
    shape: 'rect',
    stage: 'pantau_publik',
    description: 'Mengukur perubahan sentimen negatif ke positif setelah pernyataan resmi dirilis.',
  },
  mereda: {
    id: 'mereda',
    label: 'Krisis mereda?',
    sublabel: 'Evaluasi Dampak',
    shape: 'diamond',
    stage: 'pantau_publik',
    description: 'Memastikan percakapan publik kembali kondusif sebelum menutup penanganan.',
  },
  perbarui: {
    id: 'perbarui',
    label: 'Perbarui Respons',
    sublabel: 'Tidak · Kembali Memantau',
    shape: 'rect',
    stage: 'pernyataan',
    description: 'Jika sentimen belum membaik, perbarui pernyataan/tindakan dan pantau ulang.',
  },
  evaluasi: {
    id: 'evaluasi',
    label: 'Evaluasi dan Laporan',
    sublabel: 'Ya · Pelajaran untuk SOP',
    shape: 'rect',
    stage: 'evaluasi',
    description: 'Mendokumentasikan akar masalah dan poin perbaikan ke dalam arsip SOP organisasi.',
  },
  end: {
    id: 'end',
    label: 'End',
    sublabel: 'Kasus Selesai',
    shape: 'oval',
    stage: 'selesai',
    description: 'Penanganan krisis ditutup secara resmi dan arsip laporan siap diunduh.',
  },
};

export function FlowchartView({
  incident,
  onJumpToStage,
  onResetFlow,
}: FlowchartViewProps) {
  const [inspectedId, setInspectedId] = useState<string>('krisis_tinggi');
  const inspected = FLOW_NODES[inspectedId] ?? FLOW_NODES.start;

  const isStageActive = (stage: FlowchartStage) => incident.stage === stage;

  const renderNodeButton = (nodeId: string, extraStyle = '') => {
    const node = FLOW_NODES[nodeId];
    const active = isStageActive(node.stage);
    const selected = inspectedId === nodeId;

    return (
      <motion.button
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.98 }}
        type="button"
        onClick={() => setInspectedId(nodeId)}
        className={`relative text-center px-4 py-3 transition-all cursor-pointer border ${
          node.shape === 'oval'
            ? 'rounded-full'
            : node.shape === 'diamond'
            ? 'rounded-2xl border-dashed'
            : 'rounded-xl'
        } ${
          selected
            ? 'bg-[#0F214D] text-white border-[#0F214D] shadow-lg'
            : active
            ? 'bg-blue-50 text-[#0F214D] border-[#2563EB] shadow-sm'
            : 'bg-white/90 text-[#0B1530] border-[#0B1530]/14 hover:border-[#0F214D]/40'
        } ${extraStyle}`}
      >
        <p className="text-xs font-bold leading-tight">{node.label}</p>
        <p
          className={`text-[11px] mt-0.5 ${
            selected ? 'text-blue-200' : 'text-slate-500'
          }`}
        >
          {node.sublabel}
        </p>
      </motion.button>
    );
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-[#0B1530]">
            Flowchart Pengelolaan Krisis Media Sosial
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Klik setiap simpul flowchart untuk melihat detail alur dan langsung mengeksekusi tahap tersebut.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={onResetFlow}
            className="px-3.5 py-2 rounded-xl text-xs font-medium bg-white border border-[#0B1530]/12 text-[#0B1530] hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Ulangi dari START
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={() => onJumpToStage(incident.stage)}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#0F214D] text-white hover:bg-[#162F6E] flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            Jalankan Tahap Aktif
          </motion.button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Interactive Diagram Canvas */}
        <div className="xl:col-span-8 glass-panel rounded-2xl p-6 overflow-x-auto">
          <div className="min-w-[540px] flex flex-col items-center space-y-2.5">
            {renderNodeButton('start', 'w-44')}
            <ArrowDown className="w-4 h-4 text-[#0F214D]/50" aria-hidden="true" />
            {renderNodeButton('mention', 'w-64')}
            <ArrowDown className="w-4 h-4 text-[#0F214D]/50" aria-hidden="true" />

            {/* Indikasi Krisis Branch */}
            <div className="w-full grid grid-cols-3 items-center gap-3">
              <div />
              <div className="flex justify-center">{renderNodeButton('indikasi', 'w-52')}</div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 text-[11px] font-mono text-slate-500">
                  <span>Tidak</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </div>
                {renderNodeButton('lanjut', 'flex-1')}
              </div>
            </div>

            <div className="flex items-center gap-1 text-[11px] font-mono text-[#2563EB]">
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
              <span>Ya</span>
            </div>

            {renderNodeButton('klasifikasi', 'w-64')}
            <ArrowDown className="w-4 h-4 text-[#0F214D]/50" aria-hidden="true" />

            {/* Krisis Tinggi Branch */}
            <div className="w-full grid grid-cols-3 items-center gap-3">
              <div className="flex items-center justify-end gap-2">
                {renderNodeButton('tim_kritis', 'flex-1')}
                <span className="text-[11px] font-mono text-red-700 font-semibold">Ya</span>
              </div>
              <div className="flex justify-center">
                {renderNodeButton('krisis_tinggi', 'w-52')}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono text-slate-500 font-semibold">Tidak</span>
                {renderNodeButton('balas_admin', 'flex-1')}
              </div>
            </div>

            <ArrowDown className="w-4 h-4 text-[#0F214D]/50" aria-hidden="true" />
            {renderNodeButton('rilis', 'w-64')}
            <ArrowDown className="w-4 h-4 text-[#0F214D]/50" aria-hidden="true" />
            {renderNodeButton('pantau', 'w-64')}
            <ArrowDown className="w-4 h-4 text-[#0F214D]/50" aria-hidden="true" />

            {/* Krisis Mereda Branch */}
            <div className="w-full grid grid-cols-3 items-center gap-3">
              <div />
              <div className="flex justify-center">{renderNodeButton('mereda', 'w-52')}</div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 text-[11px] font-mono text-amber-700">
                  <span>Tidak</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </div>
                {renderNodeButton('perbarui', 'flex-1')}
              </div>
            </div>

            <div className="flex items-center gap-1 text-[11px] font-mono text-emerald-700">
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
              <span>Ya</span>
            </div>

            {renderNodeButton('evaluasi', 'w-64')}
            <ArrowDown className="w-4 h-4 text-[#0F214D]/50" aria-hidden="true" />
            {renderNodeButton('end', 'w-44')}
          </div>
        </div>

        {/* Right Node Inspector */}
        <div className="xl:col-span-4 glass-navy rounded-2xl p-6 text-white space-y-5 sticky top-6">
          <div>
            <span className="text-[11px] font-mono text-blue-300">
              Inspektor Simpul Flowchart
            </span>
            <h3 className="text-xl font-display font-bold mt-1">{inspected.label}</h3>
            <p className="text-xs text-blue-200/85 mt-0.5">{inspected.sublabel}</p>
          </div>

          <p className="text-sm text-blue-50/90 leading-relaxed">{inspected.description}</p>

          <div className="p-4 rounded-xl glass-navy-soft space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-blue-200/75">Kasus Aktif</span>
              <span className="font-semibold text-right max-w-[180px] truncate">
                {incident.title}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-200/75">Level Saat Ini</span>
              <span className="font-mono uppercase">{incident.level}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-200/75">Tahap Flowchart Aktif</span>
              <span className="font-mono capitalize">{incident.stage.replace('_', ' ')}</span>
            </div>
          </div>

          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={() => onJumpToStage(inspected.stage)}
            className="w-full py-3 px-4 rounded-xl text-xs font-semibold bg-white text-[#0B1838] hover:bg-blue-50 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4" aria-hidden="true" />
            Buka Tahap Ini di Alur Langkah
          </motion.button>
        </div>
      </div>
    </div>
  );
}
