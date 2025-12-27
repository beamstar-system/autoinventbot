export interface Invention {
  title: string;
  tagline: string;
  description: string;
  targetAudience: string;
  usp: string; // Unique Selling Point
  category: string;
}

export interface SubmissionLog {
  id: string;
  timestamp: Date;
  inventionTitle: string;
  targetCompany: string;
  status: 'PENDING' | 'SUBMITTED' | 'REJECTED' | 'ACCEPTED';
  message: string;
}

export enum BotStatus {
  IDLE = 'IDLE',
  GENERATING = 'GENERATING',
  SUBMITTING = 'SUBMITTING',
  COOLDOWN = 'COOLDOWN'
}

export interface InvestorProfile {
  name: string;
  focus: string;
  url: string;
}