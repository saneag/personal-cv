'use client';
import { useEffect } from 'react';

// Focus rings should only appear for keyboard navigation, even when a library
// restores focus programmatically after a mouse interaction.
export function InputModality() {
  useEffect(() => {
    const root = document.documentElement;
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === 'Tab') root.dataset.input = 'keyboard';
    };
    const pointer = () => {
      delete root.dataset.input;
    };
    window.addEventListener('keydown', keyboard, true);
    window.addEventListener('pointerdown', pointer, true);
    return () => {
      window.removeEventListener('keydown', keyboard, true);
      window.removeEventListener('pointerdown', pointer, true);
    };
  }, []);
  return null;
}
