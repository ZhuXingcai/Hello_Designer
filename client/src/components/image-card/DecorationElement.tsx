/**
 * DecorationElement component.
 * Renders CSS/SVG-based skeuomorphic decorations (tape, pushpin, paperclip, washi tape)
 * as small visual accents positioned absolutely on ImageCard edges.
 *
 * Validates: Requirements 2.4, 6.5
 */

import type { DecorationType } from '@/types';

interface DecorationElementProps {
  type: DecorationType;
  position?: 'top-left' | 'top-right' | 'top-center';
}

function TapeDecoration({ position }: { position: string }) {
  const positionClasses =
    position === 'top-left'
      ? '-left-1 -top-2 -rotate-6'
      : position === 'top-right'
        ? '-right-1 -top-2 rotate-6'
        : 'left-1/2 -translate-x-1/2 -top-2 rotate-1';

  return (
    <div
      className={`absolute ${positionClasses} w-10 h-4 rounded-sm pointer-events-none`}
      aria-hidden="true"
    >
      <div className="w-full h-full bg-amber-200/60 dark:bg-amber-300/40 rounded-sm shadow-sm border border-amber-300/30 backdrop-blur-[1px]" />
    </div>
  );
}

function PushpinDecoration() {
  return (
    <div
      className="absolute left-1/2 -translate-x-1/2 -top-1.5 pointer-events-none"
      aria-hidden="true"
    >
      {/* Pin head */}
      <div className="w-3 h-3 rounded-full bg-gradient-to-br from-red-400 to-red-600 shadow-md border border-red-700/30">
        {/* Pin highlight */}
        <div className="absolute top-0.5 left-0.5 w-1 h-1 rounded-full bg-white/50" />
      </div>
      {/* Pin shadow */}
      <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-black/10 blur-[1px]" />
    </div>
  );
}

function PaperclipDecoration({ position }: { position: string }) {
  const positionClasses =
    position === 'top-left'
      ? '-left-1 -top-1'
      : position === 'top-right'
        ? '-right-1 -top-1'
        : 'right-1 -top-1';

  return (
    <div
      className={`absolute ${positionClasses} pointer-events-none`}
      aria-hidden="true"
    >
      <svg
        width="12"
        height="24"
        viewBox="0 0 12 24"
        fill="none"
        className="drop-shadow-sm"
      >
        <path
          d="M3 2C3 1.5 4 1 6 1C8 1 9 1.5 9 2V18C9 20 8 22 6 22C4 22 3 20 3 18V6C3 5 4 4 6 4C8 4 9 5 9 6V16"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          className="text-gray-400 dark:text-gray-500"
        />
      </svg>
    </div>
  );
}

function WashiTapeDecoration({ position }: { position: string }) {
  const positionClasses =
    position === 'top-left'
      ? '-left-2 -top-1.5 -rotate-3'
      : position === 'top-right'
        ? '-right-2 -top-1.5 rotate-3'
        : 'left-1/2 -translate-x-1/2 -top-1.5 rotate-0';

  return (
    <div
      className={`absolute ${positionClasses} w-12 h-3 pointer-events-none`}
      aria-hidden="true"
    >
      <div className="w-full h-full rounded-[1px] bg-gradient-to-r from-pink-300/50 via-purple-300/50 to-blue-300/50 dark:from-pink-400/30 dark:via-purple-400/30 dark:to-blue-400/30 border-y border-dashed border-white/40">
        {/* Pattern dots */}
        <div className="flex items-center justify-around h-full px-1">
          <div className="w-1 h-1 rounded-full bg-white/60" />
          <div className="w-1 h-1 rounded-full bg-white/60" />
          <div className="w-1 h-1 rounded-full bg-white/60" />
          <div className="w-1 h-1 rounded-full bg-white/60" />
        </div>
      </div>
    </div>
  );
}

export function DecorationElement({
  type,
  position = 'top-center',
}: DecorationElementProps) {
  switch (type) {
    case 'tape':
      return <TapeDecoration position={position} />;
    case 'pushpin':
      return <PushpinDecoration />;
    case 'paperclip':
      return <PaperclipDecoration position={position} />;
    case 'washi_tape':
      return <WashiTapeDecoration position={position} />;
    default:
      return null;
  }
}
