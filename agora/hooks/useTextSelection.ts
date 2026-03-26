'use client';

import { useEffect, useState, useCallback, useRef } from 'react';

interface SelectionState {
  text: string;
  x: number;
  y: number;
  visible: boolean;
}

export function useTextSelection(containerRef: React.RefObject<HTMLDivElement | null>) {
  const [selection, setSelection] = useState<SelectionState>({
    text: '',
    x: 0,
    y: 0,
    visible: false,
  });

  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseUp = useCallback(() => {
    if (hideTimer.current) clearTimeout(hideTimer.current);

    const sel = window.getSelection();
    const text = sel?.toString().trim() ?? '';

    // Minimum 20 chars pour la sélection
    if (text.length < 20 || !containerRef.current) {
      hideTimer.current = setTimeout(() =>
        setSelection(s => ({ ...s, visible: false })),
        300
      );
      return;
    }

    // Vérifie que la sélection est dans le container
    const range = sel!.getRangeAt(0);
    if (!containerRef.current.contains(range.commonAncestorContainer)) {
      setSelection(s => ({ ...s, visible: false }));
      return;
    }

    const rect = range.getBoundingClientRect();
    setSelection({
      text,
      x: rect.left + rect.width / 2,
      y: rect.top + window.scrollY - 50,
      visible: true,
    });
  }, [containerRef]);

  useEffect(() => {
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [handleMouseUp]);

  const clearSelection = useCallback(() => {
    setSelection(s => ({ ...s, visible: false }));
    window.getSelection()?.removeAllRanges();
  }, []);

  return { selection, clearSelection };
}
