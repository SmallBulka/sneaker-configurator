import React, { useEffect } from 'react';
import { useModal } from '../contexts/ModalContext';
import './ModalOverlay.css';

const ModalOverlay: React.FC = () => {
  const { isModalOpen, modalContent, closeModal } = useModal();

  useEffect(() => {
    // Блокируем скролл при открытии
    if (isModalOpen) {
      document.body.style.overflow = 'hidden';
      document.body.style.height = '100vh';
    }

    return () => {
      // Разблокируем скролл при закрытии
      document.body.style.overflow = '';
      document.body.style.height = '';
    };
  }, [isModalOpen]);

  if (!isModalOpen) return null;

  return (
    <div className="modal-overlay-global" onClick={closeModal}>
      <div className="modal-content-global" onClick={(e) => e.stopPropagation()}>
        {modalContent}
      </div>
    </div>
  );
};

export default ModalOverlay;
