import { useEffect } from "react";

function ModalOverlay({ children, isOpen, onClose }) {
  useEffect(() => {
    // Блокируем скролл при открытии
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.body.style.height = '100vh';
    }
    
    return () => {
      // Разблокируем скролл при закрытии
      document.body.style.overflow = '';
      document.body.style.height = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;
  return (<div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}
export default ModalOverlay;