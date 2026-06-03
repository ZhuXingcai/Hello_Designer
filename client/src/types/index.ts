// Re-export all shared types
export type {
  DecorationType,
  NoteType,
  ImageStatus,
  Keyword,
  ImageData,
  NoteData,
  DayData,
  WeekData,
  WeekDataResponse,
  WeekSummaryResponse,
} from '@shared/types';

// Client-only types

export type Theme = 'light' | 'dark' | 'system';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export interface UploadProgress {
  fileId: string;
  progress: number;
  status: 'uploading' | 'analyzing' | 'complete' | 'error';
  error?: string;
}
