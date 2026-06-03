/**
 * API client for communicating with the backend.
 * Provides typed functions for all API endpoints.
 */

import type {
  WeekDataResponse,
  WeekSummaryResponse,
  ImageData,
  NoteData,
  NoteType,
} from '@/types';

const API_BASE = '/api';

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }
  return response.json();
}

async function handleEmptyResponse(response: Response): Promise<void> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }
}

/** Fetch week data by weekId (e.g. "2025-W03") */
export async function fetchWeekData(weekId: string): Promise<WeekDataResponse> {
  const response = await fetch(`${API_BASE}/weeks/${weekId}`);
  return handleResponse<WeekDataResponse>(response);
}

/** Upload an image file for a specific date and week */
export async function uploadImage(
  file: File,
  date: string,
  weekId: string
): Promise<ImageData> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('date', date);
  formData.append('weekId', weekId);

  const response = await fetch(`${API_BASE}/images`, {
    method: 'POST',
    body: formData,
  });
  return handleResponse<ImageData>(response);
}

/** Get image with keywords and status */
export async function getImage(id: string): Promise<ImageData> {
  const response = await fetch(`${API_BASE}/images/${id}`);
  return handleResponse<ImageData>(response);
}

/** Delete an image and its associated keywords */
export async function deleteImage(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/images/${id}`, {
    method: 'DELETE',
  });
  return handleEmptyResponse(response);
}

/** Regenerate keywords for an image via Gemini */
export async function regenerateKeywords(imageId: string): Promise<ImageData> {
  const response = await fetch(
    `${API_BASE}/images/${imageId}/keywords/regenerate`,
    { method: 'POST' }
  );
  return handleResponse<ImageData>(response);
}

/** Delete a single keyword from an image */
export async function deleteKeyword(
  imageId: string,
  keywordId: string
): Promise<void> {
  const response = await fetch(
    `${API_BASE}/images/${imageId}/keywords/${keywordId}`,
    { method: 'DELETE' }
  );
  return handleEmptyResponse(response);
}

/** Create a new note for a week */
export async function createNote(
  weekId: string,
  type: NoteType,
  content?: string
): Promise<NoteData> {
  const response = await fetch(`${API_BASE}/notes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ weekId, type, content }),
  });
  return handleResponse<NoteData>(response);
}

/** Update a note's content (for auto-save) */
export async function updateNote(
  id: string,
  content: string
): Promise<{ id: string; content: string; updatedAt: string }> {
  const response = await fetch(`${API_BASE}/notes/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  });
  return handleResponse<{ id: string; content: string; updatedAt: string }>(response);
}

/** Delete a note */
export async function deleteNote(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/notes/${id}`, {
    method: 'DELETE',
  });
  return handleEmptyResponse(response);
}

/** Fetch week summary statistics */
export async function fetchWeekSummary(
  weekId: string
): Promise<WeekSummaryResponse> {
  const response = await fetch(`${API_BASE}/summary/${weekId}`);
  return handleResponse<WeekSummaryResponse>(response);
}
