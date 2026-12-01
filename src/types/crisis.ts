export type CrisisLevel = 'rendah' | 'sedang' | 'tinggi';

export type Platform = 'X' | 'TikTok' | 'Instagram' | 'Threads';

export type Sentiment = 'negatif' | 'netral' | 'positif';

export type MentionStatus = 'baru' | 'dibalas' | 'dieskalasi' | 'selesai';

export type FlowchartStage =
  | 'monitoring'
  | 'klasifikasi'
  | 'penanganan'
  | 'pernyataan'
  | 'pantau_publik'
  | 'evaluasi'
  | 'selesai';

export type LayoutMode = 'A' | 'B' | 'C';

export type AppSection = 'workspace' | 'flowchart' | 'sop' | 'iterasi';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatar: string;
  availability: 'Tersedia' | 'Siaga Krisis' | 'Bertugas';
}

export interface ReplyEntry {
  id: string;
  author: string;
  role: string;
  text: string;
  timestamp: string;
}

export interface MentionItem {
  id: string;
  authorName: string;
  handle: string;
  platform: Platform;
  content: string;
  timestamp: string;
  timeBucket: string;
  reach: number;
  likes: number;
  shares: number;
  sentiment: Sentiment;
  suggestedLevel: CrisisLevel;
  status: MentionStatus;
  assignedTo?: string;
  replies: ReplyEntry[];
}

export interface SentimentPoint {
  label: string;
  positif: number;
  netral: number;
  negatif: number;
  reach: number;
}

export interface OfficialStatement {
  fakta: string;
  empati: string;
  tindakan: string;
  channels: Platform[];
  publishedAt?: string;
  isDraftSaved?: boolean;
}

export interface IncidentCase {
  id: string;
  title: string;
  topicTag: string;
  startedAt: string;
  level: CrisisLevel;
  indicationDetected: boolean;
  stage: FlowchartStage;
  escalatedToDirector: boolean;
  assignedDirectorId: string;
  escalationNote: string;
  monitoringCycles: number;
  responseIterations: number;
  avgResponseMinutes: number;
  statement: OfficialStatement;
  mentions: MentionItem[];
  sentimentSeries: {
    '6j': SentimentPoint[];
    '24j': SentimentPoint[];
    '7h': SentimentPoint[];
  };
}

export interface SopReport {
  id: string;
  incidentTitle: string;
  date: string;
  peakLevel: CrisisLevel;
  durationHours: number;
  totalMentions: number;
  rootCause: string;
  actionSummary: string;
  lessonsLearned: string[];
  authorName: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  tone: 'navy' | 'success' | 'warning' | 'danger';
}
