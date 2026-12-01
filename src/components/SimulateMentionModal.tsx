import { PlusCircle, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { CrisisLevel, MentionItem, Platform, Sentiment } from '../types/crisis';

interface SimulateMentionModalProps {
  onClose: () => void;
  onAddMention: (mention: MentionItem, autoRaiseLevel?: CrisisLevel) => void;
}

const PRESETS: {
  label: string;
  authorName: string;
  handle: string;
  platform: Platform;
  sentiment: Sentiment;
  level: CrisisLevel;
  reach: number;
  content: string;
}[] = [
  {
    label: 'Viral Kritis (Tinggi)',
    authorName: 'Rizky Consumer Watch',
    handle: '@rizkywatch',
    platform: 'X',
    sentiment: 'negatif',
    level: 'tinggi',
    reach: 96000,
    content: 'Utas lengkap keluhan pengguna pagi ini: sudah 3 jam belum ada kejelasan pengembalian dana ganda. Mohon pernyataan resmi segera!',
  },
  {
    label: 'Keluhan Produk (Sedang)',
    authorName: 'Nadia Lifestyle',
    handle: '@nadia.life',
    platform: 'TikTok',
    sentiment: 'negatif',
    level: 'sedang',
    reach: 24500,
    content: 'Kualitas kemasan kiriman kali ini agak penyok di sudutnya, padahal biasanya rapi banget.',
  },
  {
    label: 'Respons Positif (Rendah)',
    authorName: 'Aldo Prasetyo',
    handle: '@aldopras',
    platform: 'Instagram',
    sentiment: 'positif',
    level: 'rendah',
    reach: 4800,
    content: 'Apresiasi buat tim humas yang langsung klarifikasi cepat tanpa berbelit-belit. Salut!',
  },
];

export function SimulateMentionModal({
  onClose,
  onAddMention,
}: SimulateMentionModalProps) {
  const [authorName, setAuthorName] = useState('Rizky Consumer Watch');
  const [handle, setHandle] = useState('@rizkywatch');
  const [platform, setPlatform] = useState<Platform>('X');
  const [sentiment, setSentiment] = useState<Sentiment>('negatif');
  const [level, setLevel] = useState<CrisisLevel>('tinggi');
  const [reach, setReach] = useState(96000);
  const [content, setContent] = useState(PRESETS[0].content);

  const applyPreset = (p: (typeof PRESETS)[number]) => {
    setAuthorName(p.authorName);
    setHandle(p.handle);
    setPlatform(p.platform);
    setSentiment(p.sentiment);
    setLevel(p.level);
    setReach(p.reach);
    setContent(p.content);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    const mention: MentionItem = {
      id: `m-${Date.now()}`,
      authorName: authorName.trim() || 'Pengguna Anonim',
      handle: handle.trim() || '@pengguna',
      platform,
      content: content.trim(),
      timestamp: 'Baru saja',
      timeBucket: '11:00',
      reach: Number(reach) || 1500,
      likes: Math.round((Number(reach) || 1500) * 0.018),
      shares: Math.round((Number(reach) || 1500) * 0.004),
      sentiment,
      suggestedLevel: level,
      status: 'baru',
      assignedTo: 'tm-2',
      replies: [],
    };
    onAddMention(mention, level === 'tinggi' ? 'tinggi' : undefined);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1530]/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sim-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.16 }}
        className="glass-panel-strong rounded-2xl w-full max-w-xl p-6 space-y-5"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 id="sim-modal-title" className="text-lg font-display font-bold text-[#0B1530]">
              Simulasi Mention Masuk
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Uji reaksi grafik sentimen, deteksi krisis, dan antrean triage secara langsung.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => applyPreset(p)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#E8EEF8] text-[#0F214D] hover:bg-[#DCE6F7] cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F214D] mb-1">
                Nama Akun
              </label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full rounded-xl border border-[#0B1530]/12 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F214D] mb-1">
                Username
              </label>
              <input
                type="text"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                className="w-full rounded-xl border border-[#0B1530]/12 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F214D] mb-1">
                Platform
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as Platform)}
                className="w-full rounded-xl border border-[#0B1530]/12 bg-white px-2.5 py-2 text-xs"
              >
                <option value="X">X</option>
                <option value="TikTok">TikTok</option>
                <option value="Instagram">Instagram</option>
                <option value="Threads">Threads</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F214D] mb-1">
                Sentimen
              </label>
              <select
                value={sentiment}
                onChange={(e) => setSentiment(e.target.value as Sentiment)}
                className="w-full rounded-xl border border-[#0B1530]/12 bg-white px-2.5 py-2 text-xs"
              >
                <option value="negatif">Negatif</option>
                <option value="netral">Netral</option>
                <option value="positif">Positif</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F214D] mb-1">
                Saran Level
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as CrisisLevel)}
                className="w-full rounded-xl border border-[#0B1530]/12 bg-white px-2.5 py-2 text-xs"
              >
                <option value="rendah">Rendah</option>
                <option value="sedang">Sedang</option>
                <option value="tinggi">Tinggi</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F214D] mb-1">
                Jangkauan
              </label>
              <input
                type="number"
                value={reach}
                onChange={(e) => setReach(Number(e.target.value))}
                className="w-full rounded-xl border border-[#0B1530]/12 bg-white px-2.5 py-2 text-xs font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F214D] mb-1">
              Isi Mention / Komentar
            </label>
            <textarea
              rows={3}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full rounded-xl border border-[#0B1530]/12 bg-white px-3.5 py-2.5 text-sm"
            />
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
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              Tambahkan ke Pemantauan
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
