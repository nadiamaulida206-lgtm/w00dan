import {
  Activity,
  BookOpen,
  FileArchive,
  GitBranch,
  Inbox,
  LayoutDashboard,
  ListChecks,
  Menu,
  Plus,
  ShieldAlert,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { AvatarWithFallback } from './components/AvatarWithFallback';
import { EscalationModal } from './components/EscalationModal';
import { FlowchartView } from './components/FlowchartView';
import { IterativeCycleView } from './components/IterativeCycleView';
import { LayoutADashboard } from './components/LayoutADashboard';
import { LayoutBInbox } from './components/LayoutBInbox';
import { LayoutCStepper } from './components/LayoutCStepper';
import { NewIncidentModal } from './components/NewIncidentModal';
import { SimulateMentionModal } from './components/SimulateMentionModal';
import { SopArchiveView } from './components/SopArchiveView';
import {
  INITIAL_INCIDENTS,
  INITIAL_SOP_REPORTS,
  TEAM_MEMBERS,
} from './data/mockCrisisData';
import {
  AppSection,
  CrisisLevel,
  FlowchartStage,
  IncidentCase,
  LayoutMode,
  MentionItem,
  OfficialStatement,
  SopReport,
  ToastMessage,
} from './types/crisis';

export default function App() {
  const [incidents, setIncidents] = useState<IncidentCase[]>(INITIAL_INCIDENTS);
  const [activeIncidentId, setActiveIncidentId] = useState<string>(INITIAL_INCIDENTS[0].id);
  const [sopReports, setSopReports] = useState<SopReport[]>(INITIAL_SOP_REPORTS);

  const [activeSection, setActiveSection] = useState<AppSection>('workspace');
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('A');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [showSimulateModal, setShowSimulateModal] = useState(false);
  const [showEscalationModal, setShowEscalationModal] = useState(false);
  const [showNewIncidentModal, setShowNewIncidentModal] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const activeIncident =
    incidents.find((inc) => inc.id === activeIncidentId) ?? incidents[0];

  const notify = (
    title: string,
    detail?: string,
    tone: ToastMessage['tone'] = 'navy'
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, title, detail, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const updateActiveIncident = (updater: (inc: IncidentCase) => IncidentCase) => {
    setIncidents((prev) =>
      prev.map((inc) => (inc.id === activeIncident.id ? updater(inc) : inc))
    );
  };

  const handleChangeLevel = (level: CrisisLevel) => {
    updateActiveIncident((inc) => ({ ...inc, level }));
    notify(`Level krisis diubah ke ${level.toUpperCase()}`, activeIncident.title);
  };

  const handleReplyMention = (mentionId: string, replyText: string) => {
    updateActiveIncident((inc) => ({
      ...inc,
      mentions: inc.mentions.map((m) =>
        m.id === mentionId
          ? {
              ...m,
              status: 'dibalas',
              replies: [
                ...m.replies,
                {
                  id: `rep-${Date.now()}`,
                  author: 'Raka Pratama',
                  role: 'Admin Media Sosial',
                  text: replyText,
                  timestamp: 'Baru saja',
                },
              ],
            }
          : m
      ),
    }));
    notify('Balasan admin terkirim', 'Status mention diperbarui menjadi dibalas.', 'success');
  };

  const handleEscalateMention = (mentionId: string) => {
    updateActiveIncident((inc) => ({
      ...inc,
      level: 'tinggi',
      escalatedToDirector: true,
      mentions: inc.mentions.map((m) =>
        m.id === mentionId ? { ...m, status: 'dieskalasi' } : m
      ),
    }));
    notify('Mention dieskalasi ke Tim Kritis', 'Level kasus ditingkatkan ke Tinggi.', 'danger');
  };

  const handleResolveMention = (mentionId: string) => {
    updateActiveIncident((inc) => ({
      ...inc,
      mentions: inc.mentions.map((m) =>
        m.id === mentionId ? { ...m, status: 'selesai' } : m
      ),
    }));
    notify('Mention ditandai selesai', undefined, 'success');
  };

  const handleBulkResolve = (ids: string[]) => {
    updateActiveIncident((inc) => ({
      ...inc,
      mentions: inc.mentions.map((m) =>
        ids.includes(m.id) ? { ...m, status: 'selesai' } : m
      ),
    }));
    notify(`${ids.length} mention diselesaikan sekaligus`, undefined, 'success');
  };

  const handleBulkEscalate = (ids: string[]) => {
    updateActiveIncident((inc) => ({
      ...inc,
      level: 'tinggi',
      escalatedToDirector: true,
      mentions: inc.mentions.map((m) =>
        ids.includes(m.id) ? { ...m, status: 'dieskalasi' } : m
      ),
    }));
    notify(`${ids.length} mention dieskalasi ke Tim Kritis`, undefined, 'danger');
  };

  const handleUpdateStatement = (statement: OfficialStatement) => {
    updateActiveIncident((inc) => ({ ...inc, statement }));
  };

  const handleSaveDraftStatement = (statement: OfficialStatement) => {
    updateActiveIncident((inc) => ({
      ...inc,
      statement: { ...statement, isDraftSaved: true },
    }));
    notify('Draf pernyataan resmi tersimpan', 'Siap ditinjau atau dirilis.');
  };

  const handlePublishStatement = (statement: OfficialStatement) => {
    const nowTime = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
    updateActiveIncident((inc) => {
      const updated6j = inc.sentimentSeries['6j'].map((pt, idx, arr) =>
        idx === arr.length - 1
          ? {
              ...pt,
              positif: Math.min(82, pt.positif + 16),
              negatif: Math.max(8, pt.negatif - 16),
            }
          : pt
      );
      return {
        ...inc,
        stage: inc.stage === 'pernyataan' ? 'pantau_publik' : inc.stage,
        statement: {
          ...statement,
          publishedAt: `Hari ini · ${nowTime} WIB`,
          isDraftSaved: true,
        },
        sentimentSeries: {
          ...inc.sentimentSeries,
          '6j': updated6j,
        },
      };
    });
    notify(
      'Pernyataan resmi dirilis',
      `Dipublikasikan ke ${statement.channels.join(', ')}. Sentimen publik mulai pulih.`,
      'success'
    );
  };

  const handleConfirmEscalation = (directorId: string, note: string) => {
    const director = TEAM_MEMBERS.find((t) => t.id === directorId);
    updateActiveIncident((inc) => ({
      ...inc,
      escalatedToDirector: true,
      assignedDirectorId: directorId,
      escalationNote: note,
      level: 'tinggi',
    }));
    notify(
      'Tim Kritis Aktif & Eskalasi Terkirim',
      `Ditangani bersama ${director?.name ?? 'Direktur Krisis'}.`,
      'warning'
    );
  };

  const handleAddSimulatedMention = (
    mention: MentionItem,
    autoRaiseLevel?: CrisisLevel
  ) => {
    updateActiveIncident((inc) => {
      const nextLevel = autoRaiseLevel === 'tinggi' ? 'tinggi' : inc.level;
      const updated6j = inc.sentimentSeries['6j'].map((pt, idx, arr) => {
        if (idx !== arr.length - 1) return pt;
        if (mention.sentiment === 'negatif') {
          return {
            ...pt,
            negatif: Math.min(92, pt.negatif + 8),
            positif: Math.max(5, pt.positif - 6),
            reach: pt.reach + mention.reach,
          };
        }
        return {
          ...pt,
          positif: Math.min(92, pt.positif + 6),
          negatif: Math.max(4, pt.negatif - 4),
          reach: pt.reach + mention.reach,
        };
      });
      return {
        ...inc,
        level: nextLevel,
        mentions: [mention, ...inc.mentions],
        sentimentSeries: {
          ...inc.sentimentSeries,
          '6j': updated6j,
        },
      };
    });
    notify(
      'Mention baru masuk ke pemantauan',
      `${mention.authorName} di ${mention.platform}`,
      mention.sentiment === 'negatif' ? 'warning' : 'success'
    );
  };

  const handleCompleteEvaluation = (payload: {
    rootCause: string;
    actionSummary: string;
    lessons: string[];
  }) => {
    const newReport: SopReport = {
      id: `sop-${Date.now().toString().slice(-4)}`,
      incidentTitle: activeIncident.title,
      date: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      peakLevel: activeIncident.level,
      durationHours: Math.max(1, activeIncident.responseIterations + 2),
      totalMentions: activeIncident.mentions.length,
      rootCause: payload.rootCause,
      actionSummary: payload.actionSummary,
      lessonsLearned: payload.lessons,
      authorName: 'Nadia Maulida',
    };
    setSopReports((prev) => [newReport, ...prev]);
    updateActiveIncident((inc) => ({ ...inc, stage: 'selesai' }));
    notify(
      'Laporan SOP diterbitkan',
      'Kasus ditutup dan pelajaran SOP disimpan ke arsip.',
      'success'
    );
  };

  const navItems: { id: AppSection; label: string; icon: typeof Activity }[] = [
    { id: 'workspace', label: 'Pusat Kendali', icon: LayoutDashboard },
    { id: 'flowchart', label: 'Flowchart SOP', icon: GitBranch },
    { id: 'sop', label: 'Arsip Laporan SOP', icon: FileArchive },
    { id: 'iterasi', label: 'Siklus Iteratif', icon: BookOpen },
  ];

  const sectionLabelMap: Record<AppSection, string> = {
    workspace: `Pusat Kendali / Alternatif ${layoutMode}`,
    flowchart: 'Flowchart SOP',
    sop: 'Arsip Laporan SOP',
    iterasi: 'Siklus Iteratif & Konsep',
  };

  return (
    <div className="min-h-screen relative text-[#0B1530] flex">
      {/* Ambient Navy & Ice-White Glass Backdrop */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none bg-[#EEF3FA]">
        <div className="absolute -top-40 -left-32 w-[540px] h-[540px] rounded-full bg-[#0F214D]/10 blur-[110px]" />
        <div className="absolute top-1/3 right-[-120px] w-[480px] h-[480px] rounded-full bg-[#2563EB]/12 blur-[120px]" />
        <div className="absolute bottom-[-160px] left-1/3 w-[520px] h-[520px] rounded-full bg-[#0B1838]/8 blur-[120px]" />
      </div>

      {/* Desktop Navy Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 glass-navy text-white z-30">
        <div className="p-6 flex items-center gap-3 border-b border-white/12">
          <div className="w-9 h-9 rounded-xl bg-white text-[#0B1838] font-display font-bold text-base flex items-center justify-center shadow-sm shrink-0">
            SG
          </div>
          <span className="font-display font-bold text-xl tracking-tight whitespace-nowrap">
            SIGAP
          </span>
        </div>

        <nav className="flex-1 px-4 py-5 space-y-1.5" aria-label="Navigasi utama">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white text-[#0B1838] shadow-sm font-semibold'
                    : 'text-blue-100/80 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}

          {/* Incident Case Switcher inside Sidebar */}
          <div className="pt-6 mt-6 border-t border-white/12 space-y-2">
            <div className="flex items-center justify-between px-2">
              <span className="text-xs font-semibold text-blue-200/80">
                Kasus Terpantau
              </span>
              <button
                type="button"
                onClick={() => setShowNewIncidentModal(true)}
                className="text-xs text-white hover:text-blue-200 flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Baru
              </button>
            </div>
            <div className="space-y-1">
              {incidents.map((inc) => {
                const selected = inc.id === activeIncident.id;
                return (
                  <button
                    key={inc.id}
                    type="button"
                    onClick={() => {
                      setActiveIncidentId(inc.id);
                      setActiveSection('workspace');
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all cursor-pointer ${
                      selected
                        ? 'glass-navy-soft text-white font-semibold'
                        : 'text-blue-100/70 hover:bg-white/8 hover:text-white'
                    }`}
                  >
                    <p className="truncate">{inc.title}</p>
                    <p className="text-[11px] text-blue-200/65 font-mono mt-0.5 capitalize">
                      {inc.level} · {inc.mentions.length} mention
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Active Team Roster */}
        <div className="p-4 border-t border-white/12 space-y-2.5">
          <p className="text-xs font-semibold text-blue-200/80 px-1">Tim Tanggap Krisis</p>
          <div className="space-y-2">
            {TEAM_MEMBERS.map((member) => (
              <button
                key={member.id}
                type="button"
                onClick={() =>
                  notify(member.name, `${member.role} · Status: ${member.availability}`)
                }
                className="w-full flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-white/10 transition-colors text-left cursor-pointer"
              >
                <AvatarWithFallback
                  src={member.avatar}
                  name={member.name}
                  className="w-8 h-8"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{member.name}</p>
                  <p className="text-[11px] text-blue-200/75 truncate">{member.role}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#0B1530]/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.18 }}
              className="relative w-72 max-w-[85vw] glass-navy text-white flex flex-col z-10 p-5 space-y-5"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/12">
                <span className="font-display font-bold text-xl">SIGAP</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Tutup menu"
                  className="p-2 rounded-lg hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveSection(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium cursor-pointer ${
                        active ? 'bg-white text-[#0B1838]' : 'text-blue-100 hover:bg-white/10'
                      }`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="pt-4 border-t border-white/12 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-blue-200">Kasus</span>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setShowNewIncidentModal(true);
                    }}
                    className="text-xs text-white underline cursor-pointer"
                  >
                    + Baru
                  </button>
                </div>
                {incidents.map((inc) => (
                  <button
                    key={inc.id}
                    type="button"
                    onClick={() => {
                      setActiveIncidentId(inc.id);
                      setActiveSection('workspace');
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs cursor-pointer ${
                      inc.id === activeIncident.id
                        ? 'glass-navy-soft text-white font-semibold'
                        : 'text-blue-100/75'
                    }`}
                  >
                    {inc.title}
                  </button>
                ))}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 glass-panel border-b border-[#0B1530]/8 px-4 sm:px-8 py-3.5">
          <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Buka menu navigasi"
                className="lg:hidden p-2 rounded-xl bg-white border border-[#0B1530]/10 text-[#0B1530] cursor-pointer"
              >
                <Menu className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
                <span className="font-display font-bold text-[#0F214D] whitespace-nowrap">
                  SIGAP
                </span>
                <span className="text-slate-300" aria-hidden="true">/</span>
                <span className="text-slate-600 font-medium truncate">
                  {sectionLabelMap[activeSection]}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => setShowSimulateModal(true)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-[#0B1530]/14 text-[#0B1530] hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Simulasi Mention
              </motion.button>

              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => setShowEscalationModal(true)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#0F214D] text-white hover:bg-[#162F6E] shadow-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                Eskalasi Tim
              </motion.button>
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 px-4 sm:px-8 py-6">
          <div className="max-w-[1360px] mx-auto space-y-6">
            {activeSection === 'workspace' && (
              <>
                {/* Workspace Toolbar: 3 Alternatif Layout Switcher */}
                <div className="glass-panel rounded-2xl p-3 sm:px-5 sm:py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <Activity className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
                    <span className="font-medium">Konsep Tata Letak:</span>
                    <span className="hidden sm:inline text-slate-500">
                      Pilih salah satu dari 3 alternatif desain dashboard
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#E8EEF8] border border-[#0B1530]/6">
                    {(
                      [
                        {
                          id: 'A' as LayoutMode,
                          label: 'A. Dashboard Grafik',
                          icon: LayoutDashboard,
                        },
                        {
                          id: 'B' as LayoutMode,
                          label: 'B. Daftar & Inbox',
                          icon: Inbox,
                        },
                        {
                          id: 'C' as LayoutMode,
                          label: 'C. Alur Langkah',
                          icon: ListChecks,
                        },
                      ]
                    ).map((tab) => {
                      const Icon = tab.icon;
                      const active = layoutMode === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setLayoutMode(tab.id)}
                          className={`relative px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                            active
                              ? 'text-white'
                              : 'text-[#0B1530]/75 hover:text-[#0B1530]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="activeLayoutTab"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="absolute inset-0 bg-[#0F214D] rounded-lg shadow-sm -z-0"
                            />
                          )}
                          <Icon className="w-3.5 h-3.5 relative z-10" aria-hidden="true" />
                          <span className="relative z-10">{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Active Layout View */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${activeIncident.id}-${layoutMode}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16 }}
                  >
                    {layoutMode === 'A' && (
                      <LayoutADashboard
                        incident={activeIncident}
                        onChangeLevel={handleChangeLevel}
                        onOpenEscalation={() => setShowEscalationModal(true)}
                        onReplyMention={handleReplyMention}
                        onEscalateMention={handleEscalateMention}
                        onResolveMention={handleResolveMention}
                        onUpdateStatement={handleUpdateStatement}
                        onPublishStatement={handlePublishStatement}
                        onSaveDraftStatement={handleSaveDraftStatement}
                        onNotify={(t, d) => notify(t, d)}
                        onJumpToFlowchart={() => setActiveSection('flowchart')}
                      />
                    )}

                    {layoutMode === 'B' && (
                      <LayoutBInbox
                        incident={activeIncident}
                        onChangeLevel={handleChangeLevel}
                        onOpenEscalation={() => setShowEscalationModal(true)}
                        onReplyMention={handleReplyMention}
                        onEscalateMention={handleEscalateMention}
                        onResolveMention={handleResolveMention}
                        onBulkResolve={handleBulkResolve}
                        onBulkEscalate={handleBulkEscalate}
                        onUpdateStatement={handleUpdateStatement}
                        onPublishStatement={handlePublishStatement}
                        onSaveDraftStatement={handleSaveDraftStatement}
                        onNotify={(t, d) => notify(t, d)}
                      />
                    )}

                    {layoutMode === 'C' && (
                      <LayoutCStepper
                        incident={activeIncident}
                        onSetStage={(stage) =>
                          updateActiveIncident((inc) => ({ ...inc, stage }))
                        }
                        onChangeLevel={handleChangeLevel}
                        onLogMonitoringLoop={() => {
                          updateActiveIncident((inc) => ({
                            ...inc,
                            monitoringCycles: inc.monitoringCycles + 1,
                          }));
                          notify(
                            'Siklus monitoring dilanjutkan',
                            'Tidak ditemukan indikasi krisis baru pada putaran ini.'
                          );
                        }}
                        onActivateEscalation={handleConfirmEscalation}
                        onAdminFastResponse={() =>
                          notify(
                            'Respons cepat admin dikirim',
                            'Lanjutkan ke penyusunan pernyataan resmi.',
                            'success'
                          )
                        }
                        onUpdateStatement={handleUpdateStatement}
                        onPublishStatement={handlePublishStatement}
                        onSaveDraftStatement={handleSaveDraftStatement}
                        onLoopUpdateResponse={() => {
                          updateActiveIncident((inc) => ({
                            ...inc,
                            responseIterations: inc.responseIterations + 1,
                          }));
                          notify(
                            'Masuk siklus pembaruan respons',
                            'Perbarui pernyataan resmi dan kembali memantau respons publik.',
                            'warning'
                          );
                        }}
                        onCompleteEvaluation={handleCompleteEvaluation}
                        onNotify={(t, d) => notify(t, d)}
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </>
            )}

            {activeSection === 'flowchart' && (
              <FlowchartView
                incident={activeIncident}
                onJumpToStage={(stage: FlowchartStage) => {
                  updateActiveIncident((inc) => ({ ...inc, stage }));
                  setActiveSection('workspace');
                  setLayoutMode('C');
                  notify('Berpindah ke tahap flowchart', `Tahap aktif: ${stage}`);
                }}
                onResetFlow={() => {
                  updateActiveIncident((inc) => ({ ...inc, stage: 'monitoring' }));
                  notify('Alur flowchart diulang dari START');
                }}
              />
            )}

            {activeSection === 'sop' && (
              <SopArchiveView
                reports={sopReports}
                onAddSop={(report) => {
                  setSopReports((prev) => [report, ...prev]);
                  notify('Laporan SOP baru disimpan', report.incidentTitle, 'success');
                }}
                onNotify={(t, d) => notify(t, d)}
              />
            )}

            {activeSection === 'iterasi' && (
              <IterativeCycleView
                onActivateLayout={(mode) => {
                  setLayoutMode(mode);
                  setActiveSection('workspace');
                  notify(`Alternatif Layout ${mode} diaktifkan`);
                }}
                onNotify={(t, d) => notify(t, d)}
              />
            )}
          </div>
        </main>
      </div>

      {/* Modals */}
      {showSimulateModal && (
        <SimulateMentionModal
          onClose={() => setShowSimulateModal(false)}
          onAddMention={handleAddSimulatedMention}
        />
      )}

      {showEscalationModal && (
        <EscalationModal
          incident={activeIncident}
          onClose={() => setShowEscalationModal(false)}
          onConfirmEscalation={handleConfirmEscalation}
        />
      )}

      {showNewIncidentModal && (
        <NewIncidentModal
          onClose={() => setShowNewIncidentModal(false)}
          onCreate={(newInc) => {
            setIncidents((prev) => [newInc, ...prev]);
            setActiveIncidentId(newInc.id);
            setActiveSection('workspace');
            notify('Kasus krisis baru dibuat', newInc.title, 'success');
          }}
        />
      )}

      {/* Glass Toast Feedback Stack */}
      <div
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
        aria-live="polite"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              className="pointer-events-auto glass-navy rounded-xl px-4 py-3 text-white shadow-xl flex items-start justify-between gap-3"
            >
              <div>
                <p className="text-xs font-semibold">{toast.title}</p>
                {toast.detail && (
                  <p className="text-[11px] text-blue-200/85 mt-0.5">{toast.detail}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() =>
                  setToasts((prev) => prev.filter((item) => item.id !== toast.id))
                }
                aria-label="Tutup notifikasi"
                className="text-blue-200 hover:text-white cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
