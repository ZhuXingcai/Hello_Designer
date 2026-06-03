// Shared types between client and server

export type DecorationType = 'tape' | 'pushpin' | 'paperclip' | 'washi_tape';
export type NoteType = 'text' | 'image';
export type ImageStatus = 'loading' | 'ready' | 'error';

export interface Keyword {
  id: string;
  text: string;
  createdAt: string;
}

export interface ImageData {
  id: string;
  url: string;
  date: string;
  decoration: DecorationType;
  keywords: Keyword[];
  status: ImageStatus;
  error?: string;
  retryCount: number;
}

export interface NoteData {
  id: string;
  type: NoteType;
  content: string;
  imagePath?: string;
  sortOrder: number;
  updatedAt: string;
}

export interface DayData {
  date: string;
  dayNumber: number;
  weekday: string;
  images: ImageData[];
}

export interface WeekData {
  weekId: string;
  startDate: string;
  endDate: string;
  days: DayData[];
  notes: NoteData[];
}

export interface WeekDataResponse {
  weekId: string;
  dateRange: { start: string; end: string };
  days: DayData[];
  notes: NoteData[];
}

export interface WeekSummaryResponse {
  totalItems: number;
  termsFound: number;
  topTerms: {
    rank: number;
    keyword: string;
    count: number;
  }[];
}
