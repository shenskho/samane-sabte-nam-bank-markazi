import React, { createContext, useContext, useState } from 'react';

const ModalContext = createContext();

export const useModal = () => {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error('useModal must be used within a ModalProvider');
  }
  return context;
};

export const ModalProvider = ({ children }) => {
  const [showRepairModal, setShowRepairModal] = useState(false);

  const openRepairModal = () => setShowRepairModal(true);
  const closeRepairModal = () => setShowRepairModal(false);

  const value = {
    showRepairModal,
    openRepairModal,
    closeRepairModal,
  };

  return (
    <ModalContext.Provider value={value}>
      {children}
    </ModalContext.Provider>
  );
};
