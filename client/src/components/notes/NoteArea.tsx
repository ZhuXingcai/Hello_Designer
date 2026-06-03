/**
 * NoteArea component.
 * Full-width section below day columns displaying notes
 * with add text/image buttons.
 *
 * Validates: Requirements 5.1, 5.2, 5.3, 5.4, 5.8, 6.2
 */

import { useState } from 'react';
import { BookOpen, Type, ImagePlus } from 'lucide-react';
import { createNote } from '@/lib/api-client';
import { NoteCard } from './NoteCard';
import type { NoteData } from '@/types';

interface NoteAreaProps {
  weekId: string;
  notes: NoteData[];
}

export function NoteArea({ weekId, notes: initialNotes }: NoteAreaProps) {
  const [notes, setNotes] = useState<NoteData[]>(initialNotes);
  const [isAdding, setIsAdding] = useState(false);

  const handleAddText = async () => {
    if (isAdding) return;
    setIsAdding(true);
    try {
      const newNote = await createNote(weekId, 'text', '');
      setNotes((prev) => [...prev, newNote]);
    } catch (error) {
      // Silently handle - user can retry
      console.error('Failed to create note:', error);
    } finally {
      setIsAdding(false);
    }
  };

  const handleAddImage = async () => {
    if (isAdding) return;
    setIsAdding(true);
    try {
      const newNote = await createNote(weekId, 'image', '');
      setNotes((prev) => [...prev, newNote]);
    } catch (error) {
      console.error('Failed to create image note:', error);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <section className="w-full px-6 py-6 border-t border-border" aria-label="Notes section">
      <div className="flex items-start gap-6">
        {/* Left side: NOTES label */}
        <div className="flex items-center gap-2 shrink-0 pt-2">
          <BookOpen className="w-5 h-5 text-muted-foreground" />
          <span className="font-handwriting text-2xl text-muted-foreground tracking-wide">
            NOTES
          </span>
        </div>

        {/* Notes flow layout */}
        <div className="flex-1">
          <div className="flex flex-wrap gap-4">
            {notes.map((note) => (
              <NoteCard
                key={note.id}
                id={note.id}
                content={note.content}
                type={note.type}
                weekId={weekId}
              />
            ))}
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-3 mt-4">
            <button
              onClick={handleAddText}
              disabled={isAdding}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-muted-foreground bg-secondary rounded-lg hover:bg-secondary/80 transition-colors disabled:opacity-50"
              aria-label="Add text note"
            >
              <Type className="w-4 h-4" />
              Add Text
            </button>
            <button
              onClick={handleAddImage}
              disabled={isAdding}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-muted-foreground bg-secondary rounded-lg hover:bg-secondary/80 transition-colors disabled:opacity-50"
              aria-label="Add image note"
            >
              <ImagePlus className="w-4 h-4" />
              Add Image
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
