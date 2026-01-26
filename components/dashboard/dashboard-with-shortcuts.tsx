'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useKeyboardShortcuts, KeyboardShortcut } from '@/hooks/use-keyboard-shortcuts';
import { KeyboardShortcutsModal } from '@/components/keyboard-shortcuts-modal';

export function DashboardWithShortcuts({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const shortcuts: KeyboardShortcut[] = [
    {
      key: '?',
      description: 'Show keyboard shortcuts',
      action: () => setShowShortcutsModal(!showShortcutsModal),
    },
    {
      key: 'f',
      ctrl: true,
      description: 'Focus search',
      action: () => {
        // Find and focus the search input
        const searchInput = document.querySelector<HTMLInputElement>(
          'input[placeholder*="Search"]'
        );
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
      },
    },
    {
      key: 'u',
      ctrl: true,
      description: 'Upload new document',
      action: () => {
        // Trigger upload button click
        const uploadButton = document.querySelector<HTMLButtonElement>(
          '[aria-label="Upload document"], button:has(svg[data-lucide="upload"])'
        );
        if (uploadButton) {
          uploadButton.click();
        }
      },
    },
    {
      key: 'd',
      ctrl: true,
      description: 'Go to Dashboard',
      action: () => router.push('/dashboard'),
    },
    {
      key: 'e',
      ctrl: true,
      description: 'Go to Feed',
      action: () => router.push('/feed'),
    },
    {
      key: 'r',
      ctrl: true,
      description: 'Go to Discover',
      action: () => router.push('/discover'),
    },
    {
      key: 's',
      ctrl: true,
      description: 'Go to Settings',
      action: () => router.push('/settings'),
    },
    {
      key: 'Escape',
      description: 'Close modals',
      action: () => {
        setShowShortcutsModal(false);
        // Close any open modals
        const closeButtons = document.querySelectorAll<HTMLButtonElement>(
          '[aria-label="Close"], button:has(svg[data-lucide="x"])'
        );
        if (closeButtons.length > 0) {
          closeButtons[0].click();
        }
      },
    },
  ];

  useKeyboardShortcuts(shortcuts, true);

  return (
    <>
      {children}
      <KeyboardShortcutsModal
        isOpen={showShortcutsModal}
        onClose={() => setShowShortcutsModal(false)}
        shortcuts={shortcuts}
      />
    </>
  );
}
