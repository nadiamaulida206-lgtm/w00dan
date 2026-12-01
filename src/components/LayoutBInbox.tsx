import {
  CheckCheck,
  CheckSquare,
  FileEdit,
  Inbox,
  Search,
  Send,
  ShieldAlert,
  Square,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { QUICK_REPLY_TEMPLATES } from '../data/mockCrisisData';
import {
  CrisisLevel,
  IncidentCase,
  OfficialStatement,
  Platform,
} from '../types/crisis';
import { CrisisLevelBadge } from './CrisisLevelBadge';
import { StatementEditor } from './StatementEditor';

interface LayoutBInboxProps {
  incident: IncidentCase;
  onChangeLevel: (level: CrisisLevel) => void;
  onOpenEscalation: () => void;
  onReplyMention: (mentionId: string, replyText: string) => void;
  onEscalateMention: (mentionId: string) => void;
  onResolveMention: (mentionId: string) => void;
  onBulkResolve: (mentionIds: string[]) => void;
  onBulkEscalate: (mentionIds: string[]) => void;
  onUpdateStatement: (statement: OfficialStatement) => void;
  onPublishStatement: (statement: OfficialStatement) => void;
  onSaveDraftStatement: (statement: OfficialStatement) => void;
  onNotify: (title: string, detail?: string) => void;
}

export function LayoutBInbox({
  incident,
  onChangeLevel,
  onOpenEscalation,
  onReplyMention,
  onEscalateMention,
  onResolveMention,
  onBulkResolve,
  onBulkEscalate,
  onUpdateStatement,
  onPublishStatement,
  onSaveDraftStatement,
  onNotify,
}: LayoutBInboxProps) {
  const [selectedId, setSelectedId] = useState<string>(
    incident.mentions[0]?.id ?? ''
  );
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [statusTab, setStatusTab] = useState<'semua' | 'baru' | 'dieskalasi' | 'selesai'>('semua');
  const [platformFilter, setPlatformFilter] = useState<'Semua' | Platform>('Semua');
  const [query, setQuery] = useState('');
  const [replyText, setReplyText] = useState('');
  const [showStatementDrawer, setShowStatementDrawer] = useState(false);

  const filteredQueue = useMemo(() => {
    return incident.mentions.filter((m) => {
      if (statusTab === 'baru' && m.status !== 'baru') return false;
      if (statusTab === 'dieskalasi' && m.status !== 'dieskalasi') return false;
      if (statusTab === 'selesai' && m.status !== 'selesai' && m.status !== 'dibalas') return false;
      if (platformFilter !== 'Semua' && m.platform !== platformFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          m.authorName.toLowerCase().includes(q) ||
          m.handle.toLowerCase().includes(q) ||
          m.content.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [incident.mentions, statusTab, platformFilter, query]);

  const activeMention =
    filteredQueue.find((m) => m.id === selectedId) ??
    filteredQueue[0] ??
    incident.mentions[0];

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSend = () => {
    if (!activeMention || !replyText.trim()) return;
    onReplyMention(activeMention.id, replyText.trim());
    setReplyText('');
  };

  return (
    <div className="space-y-5">
      {/* Compact Top Triage Summary Bar */}
      <div className="glass-panel rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <CrisisLevelBadge level={incident.level} />
          <span className="text-sm font-semibold text-[#0B1530]">{incident.title}</span>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {incident.mentions.filter((m) => m.status === 'baru').length} antrean belum dibalas
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#E8EEF8]">
            {(['rendah', 'sedang', 'tinggi'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => onChangeLevel(lvl)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  incident.level === lvl
                    ? 'bg-[#0F214D] text-white'
                    : 'text-[#0B1530]/70 hover:text-[#0B1530]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={() => setShowStatementDrawer((v) => !v)}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-[#0B1530]/12 text-[#0B1530] hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileEdit className="w-3.5 h-3.5" aria-hidden="true" />
            {showStatementDrawer ? 'Tutup Editor Pernyataan' : 'Buka Editor Pernyataan'}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={onOpenEscalation}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#0F214D] text-white hover:bg-[#162F6E] flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
            Eskalasi Tim
          </motion.button>
        </div>
      </div>

      {/* Optional Statement Drawer */}
      {showStatementDrawer && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
        >
          <StatementEditor
            statement={incident.statement}
            crisisLevel={incident.level}
            incidentTitle={incident.title}
            onUpdate={onUpdateStatement}
            onPublish={onPublishStatement}
            onSaveDraft={onSaveDraftStatement}
            onNotify={onNotify}
          />
        </motion.div>
      )}

      {/* Split-Pane Inbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Queue Pane */}
        <div className="lg:col-span-5 glass-panel rounded-2xl p-5 flex flex-col">
          <div className="space-y-3 pb-4 border-b border-[#0B1530]/8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Inbox className="w-4 h-4 text-[#0F214D]" aria-hidden="true" />
                <h3 className="text-base font-semibold text-[#0B1530]">Antrean Triage</h3>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {filteredQueue.length} item
              </span>
            </div>

            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari pengirim atau pesan..."
                className="w-full rounded-xl border border-[#0B1530]/10 bg-white/90 pl-9 pr-3 py-2 text-xs text-[#0B1530] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  { id: 'semua', label: 'Semua' },
                  { id: 'baru', label: 'Perlu Balas' },
                  { id: 'dieskalasi', label: 'Dieskalasi' },
                  { id: 'selesai', label: 'Ditangani' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusTab(tab.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    statusTab === tab.id
                      ? 'bg-[#0F214D] text-white'
                      : 'text-slate-600 hover:bg-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['Semua', 'X', 'TikTok', 'Instagram', 'Threads'] as const).map((pl) => (
                <button
                  key={pl}
                  type="button"
                  onClick={() => setPlatformFilter(pl)}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                    platformFilter === pl
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-[#E8EEF8] text-[#0F214D]'
                  }`}
                >
                  {pl}
                </button>
              ))}
            </div>

            {/* Bulk Actions when items checked */}
            {checkedIds.length > 0 && (
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#0F214D] text-white text-xs">
                <span className="font-mono tabular-nums">{checkedIds.length} dipilih</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onBulkResolve(checkedIds);
                      setCheckedIds([]);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-medium cursor-pointer"
                  >
                    Tandai Selesai
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onBulkEscalate(checkedIds);
                      setCheckedIds([]);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-red-500 hover:bg-red-600 font-medium cursor-pointer"
                  >
                    Eskalasi
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="divide-y divide-[#0B1530]/8 flex-1 overflow-y-auto max-h-[560px]">
            {filteredQueue.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500">
                Tidak ada mention pada filter ini.
              </div>
            ) : (
              filteredQueue.map((m) => {
                const isSelected = activeMention?.id === m.id;
                const isChecked = checkedIds.includes(m.id);
                return (
                  <div
                    key={m.id}
                    className={`py-3.5 px-2.5 transition-colors flex items-start gap-2.5 rounded-xl my-0.5 ${
                      isSelected ? 'bg-[#0F214D]/[0.06]' : 'hover:bg-white/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleCheck(m.id)}
                      aria-label={`Pilih mention dari ${m.authorName}`}
                      className="mt-0.5 text-[#0F214D]/60 hover:text-[#0F214D] cursor-pointer shrink-0"
                    >
                      {isChecked ? (
                        <CheckSquare className="w-4 h-4 text-[#2563EB]" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedId(m.id)}
                      className="flex-1 text-left cursor-pointer min-w-0"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#0B1530] truncate">
                          {m.authorName} · {m.platform}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400 shrink-0">
                          {m.timestamp}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-2 mt-1">{m.content}</p>
                      <div className="flex items-center gap-2 mt-1.5 text-[11px] font-mono">
                        <span
                          className={
                            m.sentiment === 'negatif'
                              ? 'text-red-700'
                              : m.sentiment === 'positif'
                              ? 'text-emerald-700'
                              : 'text-slate-500'
                          }
                        >
                          {m.sentiment}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="text-slate-500 capitalize">{m.status}</span>
                        <span className="text-slate-300">·</span>
                        <span className="text-slate-500 tabular-nums">
                          {m.reach.toLocaleString('id-ID')} jangkauan
                        </span>
                      </div>
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Detail & Rapid Action Pane */}
        <div className="lg:col-span-7 glass-panel rounded-2xl p-6 flex flex-col justify-between">
          {!activeMention ? (
            <div className="py-20 text-center text-sm text-slate-500">
              Pilih salah satu mention dari antrean di sebelah kiri untuk merespons.
            </div>
          ) : (
            <div className="space-y-6">
              {/* Author & Metric Header */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-4 border-b border-[#0B1530]/8">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-display font-bold text-[#0B1530]">
                      {activeMention.authorName}
                    </h3>
                    <span className="text-xs font-mono text-slate-500">
                      {activeMention.handle}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {activeMention.platform} · {activeMention.timestamp} · Status saat ini:{' '}
                    <span className="font-semibold text-[#0F214D] capitalize">
                      {activeMention.status}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={() => onEscalateMention(activeMention.id)}
                    className="px-3 py-2 rounded-xl text-xs font-semibold bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                    Eskalasi
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={() => onResolveMention(activeMention.id)}
                    className="px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    Tandai Selesai
                  </motion.button>
                </div>
              </div>

              {/* Message Content */}
              <div className="space-y-4">
                <p className="text-base text-[#0B1530] leading-relaxed font-medium">
                  "{activeMention.content}"
                </p>

                <div className="flex flex-wrap items-center gap-6 py-3 px-4 rounded-xl bg-[#0B1530]/[0.03] text-xs font-mono tabular-nums text-slate-600">
                  <span>Jangkauan: {activeMention.reach.toLocaleString('id-ID')}</span>
                  <span>Suka: {activeMention.likes.toLocaleString('id-ID')}</span>
                  <span>Bagikan: {activeMention.shares.toLocaleString('id-ID')}</span>
                  <span className="capitalize">Saran Level: {activeMention.suggestedLevel}</span>
                </div>
              </div>

              {/* Conversation Thread */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-[#0F214D]">
                  Riwayat Balasan ({activeMention.replies.length})
                </h4>
                {activeMention.replies.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Belum ada balasan admin pada mention ini.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {activeMention.replies.map((rep) => (
                      <div
                        key={rep.id}
                        className="p-3.5 rounded-xl bg-white/90 border border-[#0B1530]/8 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between text-slate-500">
                          <span className="font-semibold text-[#0F214D]">
                            {rep.author} · {rep.role}
                          </span>
                          <span className="font-mono">{rep.timestamp}</span>
                        </div>
                        <p className="text-[#0B1530] leading-relaxed">{rep.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick Reply Composer */}
              <div className="pt-4 border-t border-[#0B1530]/8 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-slate-500">
                    Templat Respons Cepat:
                  </span>
                  {QUICK_REPLY_TEMPLATES[incident.level].map((tpl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setReplyText(tpl)}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium bg-[#E8EEF8] text-[#0F214D] hover:bg-[#DCE6F7] cursor-pointer"
                    >
                      Pakai Templat #{idx + 1}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Balas ${activeMention.handle} di ${activeMention.platform}...`}
                  className="w-full rounded-xl border border-[#0B1530]/12 bg-white px-4 py-3 text-sm text-[#0B1530] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                />

                <div className="flex justify-end">
                  <motion.button
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={handleSend}
                    disabled={!replyText.trim()}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#0F214D] text-white hover:bg-[#162F6E] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    Kirim Respons Admin
                  </motion.button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
