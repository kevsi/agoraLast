import React from 'react';
import { X } from 'lucide-react';

export interface ModalProps {
  title?: string;
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  title,
  isOpen,
  onClose,
  children,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg/80 backdrop-blur-sm">
      <div className="relative w-11/12 max-w-lg rounded-lg border border-line bg-surface-1 p-6 shadow-lg">
        {title && <h2 className="mb-4 text-h3 font-semibold text-ink">{title}</h2>}
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full text-ink-subtle transition-colors duration-150 hover:bg-surface-2 hover:text-ink"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
        <div>{children}</div>
      </div>
    </div>
  );
};

export default Modal;
