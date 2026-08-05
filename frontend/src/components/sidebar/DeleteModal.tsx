'use client';

import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
}

export const DeleteModal: React.FC<DeleteModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Delete Conversation">
      <div className="space-y-4">
        <div className="flex items-center gap-3 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <p>
            This action is permanent and cannot be undone. The conversation record and all associated local files will be permanently deleted from SQLite storage.
          </p>
        </div>
        <p className="text-sm text-zinc-300">
          Are you sure you want to delete <span className="font-semibold text-zinc-100">&quot;{title}&quot;</span>?
        </p>
        <div className="flex items-center justify-end gap-2 pt-2">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            Delete Permanently
          </Button>
        </div>
      </div>
    </Modal>
  );
};
