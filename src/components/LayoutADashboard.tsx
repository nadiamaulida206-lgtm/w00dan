import {
  ArrowUpRight,
  CheckCheck,
  MessageSquareReply,
  Search,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { QUICK_REPLY_TEMPLATES } from '../data/mockCrisisData';
import {
  CrisisLevel,
  IncidentCase,
  MentionItem,
  OfficialStatement,
  Platform,
  Sentiment,
} from '../types/crisis';
import { CrisisLevelBadge } from './CrisisLevelBadge';
import { SentimentChart } from './SentimentChart';
import { StatementEditor } from './StatementEditor';

interface LayoutADashboardProps {
  incident: IncidentCase;
  onChangeLevel: (level: CrisisLevel) => void;
  onOpenEscalation: () => void;
  onReplyMention: (mentionId: string, replyText: string) => void;
  onEscalateMention: (mentionId: string) => void;
  onResolveMention: (mentionId: string) => void;
  onUpdateStatement: (statement: OfficialStatement) => void;
  onPublishStatement: (statement: OfficialStatement) => void;
  onSaveDraftStatement: (statement: OfficialStatement) => void;
  onNotify: (title: string, detail?: string) => void;
  onJumpToFlowchart: () => void;
}

export function LayoutADashboard({
  incident,
  onChangeLevel,
  onOpenEscalation,
  onReplyMention,
  onEscalateMention,
  onResolveMention,
  onUpdateStatement,
  onPublishStatement,
  onSaveDraftStatement,
  onNotify,
  onJumpToFlowchart,
}: LayoutADashboardProps) {
  const [selectedBucket, setSelectedBucket] = useState<string | null>(null);
  const [platformFilter, setPlatformFilter] = useState<'Semua' | Platform>('Semua');
  const [sentimentFilter, setSentimentFilter] = useState<'Semua' | Sentiment>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');

  const totalMentions = incident.mentions.length;
  const negativeCount = incident.mentions.filter((m) => m.sentiment === 'negatif').length;
  const negativePct = totalMentions > 0 ? Math.round((negativeCount / totalMentions) * 100) : 0;
  const totalReach = incident.mentions.reduce((acc, m) => acc + m.reach, 0);
  const resolvedCount = incident.mentions.filter(
    (m) => m.status === 'selesai' || m.status === 'dibalas'
  ).length;

  const filteredMentions = useMemo(() => {
    return incident.mentions.filter((m) => {
      if (selectedBucket && m.timeBucket !== selectedBucket) return false;
      if (platformFilter !== 'Semua' && m.platform !== platformFilter) return false;
      if (sentimentFilter !== 'Semua' && m.sentiment !== sentimentFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          m.content.toLowerCase().includes(q) ||
          m.authorName.toLowerCase().includes(q) ||
          m.handle.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [incident.mentions, selectedBucket, platformFilter, sentimentFilter, searchQuery]);

  const handleOpenReply = (m: MentionItem) => {
    if (replyingId === m.id) {
      setReplyingId(null);
      return;
    }
    setReplyingId(m.id);
    setReplyDraft(QUICK_REPLY_TEMPLATES[incident.level][0]);
  };

  const handleSendReply = (mentionId: string) => {
    if (!replyDraft.trim()) return;
    onReplyMention(mentionId, replyDraft.trim());
    setReplyingId(null);
    setReplyDraft('');
  };

  return (
    <div className="space-y-6">
      {/* Top Level Crisis Command Strip (Navy Glass Hero Panel) */}
      <div className="glass-navy rounded-2xl p-6 text-white">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-3">
              <CrisisLevelBadge level={incident.level} />
              <span className="text-xs text-blue-200/80 font-mono">
                {incident.topicTag} · {incident.startedAt}
              </span>
            </div>
            <h2 className="text-2xl font-display font-bold tracking-tight text-white [text-wrap:balance]">
              {incident.title}
            </h2>
            <p className="text-sm text-blue-100/80">
              {incident.escalatedToDirector
                ? 'Tim Kritis Aktif telah diaktifkan dan diekskalasi ke Direktur Krisis untuk koordinasi pernyataan resmi.'
                : incident.level === 'tinggi'
                ? 'Indikasi krisis tinggi terdeteksi. Sesuai SOP flowchart, aktifkan Tim Kritis dan eskalasi ke atasan.'
                : 'Situasi dapat ditangani melalui respons cepat admin media sosial dan pemantauan berkala.'}
            </p>
          </div>

          {/* Interactive Level Selector & Escalation CTA */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div className="flex items-center gap-1 p-1 rounded-xl glass-navy-soft">
              {(
                [
                  { id: 'rendah', label: 'Rendah' },
                  { id: 'sedang', label: 'Sedang' },
                  { id: 'tinggi', label: 'Tinggi' },
                ] as const
              ).map((lvl) => {
                const active = incident.level === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => onChangeLevel(lvl.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? lvl.id === 'tinggi'
                          ? 'bg-red-500 text-white shadow-sm'
                          : lvl.id === 'sedang'
                          ? 'bg-amber-500 text-slate-950 shadow-sm'
                          : 'bg-emerald-500 text-white shadow-sm'
                        : 'text-blue-100/75 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {lvl.label}
                  </button>
                );
              })}
            </div>

            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={onOpenEscalation}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                incident.level === 'tinggi'
                  ? 'bg-white text-[#0B1838] hover:bg-blue-50 shadow-md'
                  : 'glass-navy-soft text-white hover:bg-white/15'
              }`}
            >
              <ShieldAlert className="w-4 h-4" aria-hidden="true" />
              {incident.escalatedToDirector ? 'Kelola Eskalasi Tim' : 'Eskalasi ke Atasan'}
            </motion.button>
          </div>
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Total Mention Terpantau</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-display font-bold text-[#0B1530] tabular-nums">
              {totalMentions}
            </span>
            <span className="text-xs font-mono text-[#2563EB] tabular-nums">
              {resolvedCount}/{totalMentions} ditangani
            </span>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Porsi Sentimen Negatif</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-display font-bold text-[#0B1530] tabular-nums">
              {negativePct}%
            </span>
            <span
              className={`text-xs font-medium ${
                negativePct >= 50
                  ? 'text-red-700'
                  : negativePct >= 25
                  ? 'text-amber-700'
                  : 'text-emerald-700'
              }`}
            >
              {negativeCount} mention kritis
            </span>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Estimasi Jangkauan Publik</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-display font-bold text-[#0B1530] tabular-nums">
              {totalReach >= 1000
                ? `${(totalReach / 1000).toFixed(1)}rb`
                : totalReach}
            </span>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              impresi aktif
            </span>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 flex flex-col justify-between">
          <p className="text-xs font-medium text-slate-500">Kecepatan Respons Rata-rata</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-display font-bold text-[#0B1530] tabular-nums">
              {incident.avgResponseMinutes} mnt
            </span>
            <button
              type="button"
              onClick={onJumpToFlowchart}
              className="text-xs font-semibold text-[#2563EB] hover:underline flex items-center gap-0.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              Lihat Alur
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Analytics + Mentions Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Sentiment Chart + Official Statement Editor */}
        <div className="xl:col-span-7 space-y-6">
          <SentimentChart
            series={incident.sentimentSeries}
            selectedBucket={selectedBucket}
            onSelectBucket={setSelectedBucket}
          />

          <StatementEditor
            statement={incident.statement}
            crisisLevel={incident.level}
            incidentTitle={incident.title}
            onUpdate={onUpdateStatement}
            onPublish={onPublishStatement}
            onSaveDraft={onSaveDraftStatement}
            onNotify={onNotify}
          />
        </div>

        {/* Right: Latest Mentions Feed */}
        <div className="xl:col-span-5 glass-panel rounded-2xl p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-lg font-semibold text-[#0B1530] tracking-tight">
                Daftar Mention Terbaru
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {filteredMentions.length} dari {totalMentions} mention ditampilkan
              </p>
            </div>
            {(platformFilter !== 'Semua' ||
              sentimentFilter !== 'Semua' ||
              selectedBucket ||
              searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setPlatformFilter('Semua');
                  setSentimentFilter('Semua');
                  setSelectedBucket(null);
                  setSearchQuery('');
                }}
                className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                Reset Filter
              </button>
            )}
          </div>

          {/* Search & Filters */}
          <div className="space-y-3 pb-4 border-b border-[#0B1530]/8">
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari akun atau isi komentar..."
                className="w-full rounded-xl border border-[#0B1530]/10 bg-white/85 pl-9 pr-3 py-2 text-xs text-[#0B1530] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['Semua', 'X', 'TikTok', 'Instagram', 'Threads'] as const).map((pl) => (
                <button
                  key={pl}
                  type="button"
                  onClick={() => setPlatformFilter(pl)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    platformFilter === pl
                      ? 'bg-[#0F214D] text-white'
                      : 'bg-[#E8EEF8]/80 text-[#0B1530]/75 hover:bg-[#DCE6F7]'
                  }`}
                >
                  {pl}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
              <span className="text-slate-500 mr-1">Sentimen:</span>
              {(['Semua', 'negatif', 'netral', 'positif'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSentimentFilter(s)}
                  className={`px-2 py-0.5 rounded-md capitalize transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    sentimentFilter === s
                      ? 'bg-[#2563EB] text-white font-medium'
                      : 'text-slate-600 hover:bg-white'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Mentions List (Clean hairline dividers, no nested card boxes) */}
          <div className="divide-y divide-[#0B1530]/8 max-h-[760px] overflow-y-auto pr-1">
            {filteredMentions.length === 0 ? (
              <div className="py-12 text-center space-y-2">
                <p className="text-sm font-medium text-[#0B1530]">
                  Tidak ada mention yang cocok
                </p>
                <p className="text-xs text-slate-500">
                  Ubah filter sentimen, kanal, atau tambah simulasi mention baru.
                </p>
              </div>
            ) : (
              filteredMentions.map((m) => (
                <div key={m.id} className="py-4 first:pt-3 last:pb-1 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="font-semibold text-[#0B1530]">{m.authorName}</span>
                        <span className="text-slate-400">{m.handle}</span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="font-medium text-[#0F214D]">{m.platform}</span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="text-slate-400 font-mono">{m.timestamp}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
                        <span>Jangkauan {m.reach.toLocaleString('id-ID')}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            m.sentiment === 'negatif'
                              ? 'text-red-700 font-medium'
                              : m.sentiment === 'positif'
                              ? 'text-emerald-700 font-medium'
                              : 'text-slate-600'
                          }
                        >
                          Sentimen {m.sentiment}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">Status: {m.status}</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-[#0B1530]/90 leading-relaxed">{m.content}</p>

                  {/* Existing replies */}
                  {m.replies.length > 0 && (
                    <div className="pl-3 border-l border-[#2563EB]/30 space-y-1.5">
                      {m.replies.map((rep) => (
                        <div key={rep.id} className="text-xs text-slate-600">
                          <span className="font-semibold text-[#0F214D]">{rep.author}</span>{' '}
                          <span className="text-slate-400">({rep.timestamp}):</span>{' '}
                          <span>{rep.text}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Row Actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      onClick={() => handleOpenReply(m)}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#E8EEF8] text-[#0F214D] hover:bg-[#DCE6F7] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <MessageSquareReply className="w-3.5 h-3.5" aria-hidden="true" />
                      {replyingId === m.id ? 'Tutup Balasan' : 'Balas Cepat'}
                    </motion.button>

                    {m.status !== 'dieskalasi' && (
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        type="button"
                        onClick={() => onEscalateMention(m.id)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white border border-red-200 text-red-700 hover:bg-red-50 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                        Eskalasi
                      </motion.button>
                    )}

                    {m.status !== 'selesai' && (
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        type="button"
                        onClick={() => onResolveMention(m.id)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white border border-[#0B1530]/12 text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <CheckCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                        Selesai
                      </motion.button>
                    )}
                  </div>

                  {/* Inline Reply Composer */}
                  <AnimatePresence>
                    {replyingId === m.id && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                        className="pt-2 space-y-2"
                      >
                        <div className="flex flex-wrap gap-1.5">
                          {QUICK_REPLY_TEMPLATES[incident.level].map((tpl, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setReplyDraft(tpl)}
                              className="text-[11px] px-2 py-1 rounded-md bg-white border border-[#0B1530]/10 text-[#0F214D] hover:bg-blue-50 cursor-pointer"
                            >
                              Templat #{idx + 1}
                            </button>
                          ))}
                        </div>
                        <textarea
                          rows={2}
                          value={replyDraft}
                          onChange={(e) => setReplyDraft(e.target.value)}
                          placeholder="Tulis balasan admin media sosial..."
                          className="w-full rounded-xl border border-[#2563EB]/30 bg-white px-3 py-2 text-xs text-[#0B1530] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setReplyingId(null)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSendReply(m.id)}
                            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#0F214D] text-white hover:bg-[#162F6E] cursor-pointer"
                          >
                            Kirim Balasan
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
