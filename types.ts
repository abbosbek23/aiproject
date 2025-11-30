export enum MessageRole {
  USER = 'user',
  MODEL = 'model',
  SYSTEM = 'system'
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  isLoading?: boolean;
}

export interface ChartDataPoint {
  name: string;
  value: number;
  category?: string;
}

export interface ChartResponse {
  title: string;
  description: string;
  data: ChartDataPoint[];
  chartType: 'bar' | 'line' | 'area' | 'pie';
}

export enum AppMode {
  CHAT = 'CHAT',
  VISION = 'VISION',
  ANALYTICS = 'ANALYTICS'
}