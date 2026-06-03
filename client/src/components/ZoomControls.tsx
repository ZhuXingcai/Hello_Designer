/**
 * ZoomControls component.
 * Floating controls for canvas zoom: zoom in, zoom out, reset, and percentage display.
 */

import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

interface ZoomControlsProps {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
}

export function ZoomControls({ zoom, onZoomIn, onZoomOut, onReset }: ZoomControlsProps) {
  const percentage = Math.round(zoom * 100);

  return (
    <div className="fixed bottom-6 right-6 z-30 flex items-center gap-1 bg-card border border-border rounded-xl shadow-lg px-2 py-1.5">
      <button
        onClick={onZoomOut}
        className="p-1.5 rounded-lg hover:bg-muted transition-colors"
        aria-label="Zoom out"
        title="Zoom out (Ctrl + Scroll down)"
      >
        <ZoomOut className="w-4 h-4 text-muted-foreground" />
      </button>

      <button
        onClick={onReset}
        className="px-2 py-1 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors min-w-[44px] text-center"
        aria-label="Reset zoom"
        title="Reset to 100%"
      >
        {percentage}%
      </button>

      <button
        onClick={onZoomIn}
        className="p-1.5 rounded-lg hover:bg-muted transition-colors"
        aria-label="Zoom in"
        title="Zoom in (Ctrl + Scroll up)"
      >
        <ZoomIn className="w-4 h-4 text-muted-foreground" />
      </button>

      <div className="w-px h-5 bg-border mx-1" />

      <button
        onClick={onReset}
        className="p-1.5 rounded-lg hover:bg-muted transition-colors"
        aria-label="Fit to screen"
        title="Fit to screen"
      >
        <Maximize2 className="w-4 h-4 text-muted-foreground" />
      </button>
    </div>
  );
}
