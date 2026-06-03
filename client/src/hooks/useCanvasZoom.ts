/**
 * Hook for canvas-like zoom and pan functionality.
 * Supports Ctrl+Scroll to zoom centered on mouse position.
 */

import { useState, useCallback, useRef } from 'react';

const MIN_ZOOM = 0.4;
const MAX_ZOOM = 3.0;
const ZOOM_STEP = 0.08;

interface UseCanvasZoomReturn {
  zoom: number;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  handleWheel: (e: React.WheelEvent<HTMLDivElement>) => void;
  setContainerRef: (el: HTMLDivElement | null) => void;
}

export function useCanvasZoom(): UseCanvasZoomReturn {
  const [zoom, setZoom] = useState(1);
  const containerEl = useRef<HTMLDivElement | null>(null);

  const setContainerRef = useCallback((el: HTMLDivElement | null) => {
    containerEl.current = el;
  }, []);

  const zoomIn = useCallback(() => {
    setZoom((prev) => Math.min(prev + ZOOM_STEP, MAX_ZOOM));
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((prev) => Math.max(prev - ZOOM_STEP, MIN_ZOOM));
  }, []);

  const resetZoom = useCallback(() => {
    setZoom(1);
  }, []);

  const handleWheel = useCallback((e: React.WheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const container = containerEl.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const delta = e.deltaY > 0 ? -ZOOM_STEP : ZOOM_STEP;
      const prevZoom = zoom;
      const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, prevZoom + delta));

      if (nextZoom === prevZoom) return;

      const scale = nextZoom / prevZoom;
      const scrollLeft = container.scrollLeft;
      const scrollTop = container.scrollTop;

      setZoom(nextZoom);

      requestAnimationFrame(() => {
        container.scrollLeft = (scrollLeft + mouseX) * scale - mouseX;
        container.scrollTop = (scrollTop + mouseY) * scale - mouseY;
      });
    }
  }, [zoom]);

  return {
    zoom,
    zoomIn,
    zoomOut,
    resetZoom,
    handleWheel,
    setContainerRef,
  };
}
