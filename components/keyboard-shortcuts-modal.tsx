'use client';

import { X, Keyboard } from 'lucide-react';
import { KeyboardShortcut, getShortcutDisplay } from '@/hooks/use-keyboard-shortcuts';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
  shortcuts: KeyboardShortcut[];
}

export function KeyboardShortcutsModal({
  isOpen,
  onClose,
  shortcuts,
}: KeyboardShortcutsModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="glass-card p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-glass-400/20 flex items-center justify-center">
              <Keyboard className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-2xl font-bold">Keyboard Shortcuts</h2>
          </div>
          <button
            onClick={onClose}
            className="glass-button p-2 hover:bg-red-500/10 hover:text-red-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Shortcuts List */}
        <div className="space-y-3">
          {shortcuts.map((shortcut, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 glass-card hover:bg-white/5 transition-colors"
            >
              <span className="text-foreground/80">{shortcut.description}</span>
              <kbd className="px-3 py-1.5 glass-card font-mono text-sm font-semibold border border-white/10">
                {getShortcutDisplay(shortcut)}
              </kbd>
            </div>
          ))}
        </div>

        {/* Footer Note */}
        <div className="mt-6 pt-4 border-t border-white/10">
          <p className="text-sm text-foreground/60 text-center">
            Press <kbd className="px-2 py-1 glass-card font-mono text-xs mx-1">?</kbd> to toggle
            this help
          </p>
        </div>
      </div>
    </div>
  );
}
