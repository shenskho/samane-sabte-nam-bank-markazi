import React from 'react';
import { useModal } from '../../contexts/ModalContext';

const RepairModal = () => {
  const { showRepairModal, closeRepairModal } = useModal();

  if (!showRepairModal) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '0',
        maxWidth: '500px',
        width: '90%',
        boxShadow: 'none',
        border: '1px solid #dee2e6'
      }}>
        {/* Header */}
        <div style={{
          padding: '20px',
          borderBottom: '1px solid #dee2e6',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h5 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>باجه رفع نقص</h5>
          <button 
            onClick={closeRepairModal}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#666'
            }}
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '20px' }}>
          <div className="text-center" style={{ padding: '20px 0' }}>
            <p style={{ fontSize: '16px', lineHeight: '1.8', marginBottom: '20px' }}>
              آزمون استخدامی بانک مرکزی برگزار گردید و در حال حاضر امکان مذاکره به صورت تیکت تا اعلام نتایج غیر فعال می‌باشد.
            </p>
            <p style={{ fontSize: '16px', lineHeight: '1.8', color: '#666' }}>
              از صبر و شکیبایی شرکت کنندگان در آزمون تا اعلام نتایج سپاسگزاریم
            </p>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: '20px',
          borderTop: '1px solid #dee2e6',
          textAlign: 'center'
        }}>
          <button 
            onClick={closeRepairModal}
            style={{
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            متوجه شدم
          </button>
        </div>
      </div>
    </div>
  );
};

export default RepairModal;