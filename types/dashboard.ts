
export type Channel = 'Economy' | 'Mystery' | 'Math';

export type PhaseStatus = 'Pending' | 'In Progress' | 'Completed' | 'Locked';

export interface RoadmapPhase {
  id: number;
  title: string;
  description: string;
  status: PhaseStatus;
  file?: string;
}

export interface SystemLog {
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}
