/**
 * NoteCard component.
 * Individual note card with auto-save, handwriting font,
 * sticky-note styling, and save status indicator.
 *
 * Validates: Requirements 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 6.2
 */

import { useState, useCallback } from 'react';
import { useAutoSave } from '@/hooks/useAutoSave';
import { updateNote } from '@/lib/api-client';

const MAX_CHARS = 5000;
const CHAR_WARNING_THRESHOLD = 4500;

interface NoteCardProps {
  id: string;
  content: string;
  type: 'text' | 'image';
  weekId: string;
}

/**
 * Returns a slight rotation class for journal feel.
 * Uses the note id to deterministically pick a rotation.
 */
function getRotationClass(id: string): string {
  const charCode = id.charCodeAt(0) || 0;
  return charCode % 2 === 0 ? 'rotate-1' : '-rotate-1';
}

export function NoteCard({ id, content: initialContent, type, weekId }: NoteCardProps) {
  const [content, setContent] = useState(initialContent);

  const { saveStatus, triggerSave } = useAutoSave({
    saveFn: async (newContent: string) => {
      await updateNote(id, newContent);
    },
  });

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const value = e.target.value;
      if (value.length > MAX_CHARS) return;
      setContent(value);
      triggerSave(value);
    },
    [triggerSave]
  );

  const rotationClass = getRotationClass(id);
  const showCharCounter = content.length > CHAR_WARNING_THRESHOLD;
  const isAtLimit = content.length >= MAX_CHARS;

  return (
    <div
      className={`relative bg-note text-note-foreground rounded-lg p-4 shadow-sm min-w-[200px] max-w-[280px] transform ${rotationClass} transition-transform hover:rotate-0`}
    >
      {/* Decorative watercolor dot accent */}
      <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-primary/20 pointer-events-none" />

      {/* Save status indicator dot */}
      <div className="absolute top-2 right-2" aria-label={`Save status: ${saveStatus}`}>
        <div
          className={`w-2 h-2 rounded-full transition-colors ${
            saveStatus === 'saved'
              ? 'bg-green-500'
              : saveStatus === 'saving'
              ? 'bg-yellow-500'
              : saveStatus === 'error'
              ? 'bg-red-500'
              : 'bg-transparent'
          }`}
        />
      </div>

      {type === 'text' ? (
        <textarea
          value={content}
          onChange={handleChange}
          placeholder="Write a note..."
          className="w-full min-h-[120px] bg-transparent font-handwriting text-lg leading-relaxed resize-none outline-none placeholder:text-note-foreground/40 whitespace-pre-wrap"
          maxLength={MAX_CHARS}
          aria-label="Note content"
        />
      ) : (
        <div className="font-handwriting text-lg leading-relaxed whitespace-pre-wrap">
          {content}
        </div>
      )}

      {/* Character counter - shown when approaching limit */}
      {showCharCounter && (
        <div
          className={`text-xs text-right mt-1 ${
            isAtLimit ? 'text-red-500 font-medium' : 'text-note-foreground/60'
          }`}
        >
          {content.length}/{MAX_CHARS}
        </div>
      )}
    </div>
  );
}
