'use client';

import { useState, useEffect, useRef } from 'react';

export interface ContextMenuState {
  x: number;
  y: number;
  visible: boolean;
}

export function useContextMenu() {
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({
    x: 0,
    y: 0,
    visible: false,
  });

  const longPressTimer = useRef<any>(null);
  const touchStartPos = useRef<{ x: number; y: number } | null>(null);
  const hasTriggeredLongPress = useRef<boolean>(false);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Dispatch global event to close all other open context menus first
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('close-all-context-menus'));
    }

    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      visible: true,
    });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];
    touchStartPos.current = { x: touch.clientX, y: touch.clientY };
    hasTriggeredLongPress.current = false;

    // Start timer for 500ms long press
    longPressTimer.current = setTimeout(() => {
      // Dispatch global event to close all other open context menus first
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('close-all-context-menus'));
      }

      setContextMenu({
        x: touch.clientX,
        y: touch.clientY,
        visible: true,
      });
      hasTriggeredLongPress.current = true;
      if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
        window.navigator.vibrate(50);
      }
    }, 500);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartPos.current) return;
    const touch = e.touches[0];
    const dx = Math.abs(touch.clientX - touchStartPos.current.x);
    const dy = Math.abs(touch.clientY - touchStartPos.current.y);

    // Cancel timer if touch moves more than 10px (i.e. scrolling)
    if (dx > 10 || dy > 10) {
      if (longPressTimer.current) {
        clearTimeout(longPressTimer.current);
        longPressTimer.current = null;
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    if (hasTriggeredLongPress.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const closeMenu = () => {
    setContextMenu((prev) => ({ ...prev, visible: false }));
  };

  useEffect(() => {
    const handleCloseAll = () => {
      closeMenu();
    };
    const handleOutsideClick = () => {
      closeMenu();
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeMenu();
      }
    };
    if (contextMenu.visible) {
      window.addEventListener('close-all-context-menus', handleCloseAll);
      window.addEventListener('click', handleOutsideClick);
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('close-all-context-menus', handleCloseAll);
      window.removeEventListener('click', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [contextMenu.visible]);

  return {
    contextMenu,
    bind: {
      onContextMenu: handleContextMenu,
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd,
    },
    closeMenu,
  };
}
