import React from 'react';
import './ConfirmModal.css';
import { useTranslation } from 'react-i18next';

const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel }) => {
    const { t } = useTranslation();

    if (!isOpen) return null;

    return (
        <div className="custom-modal-overlay" onClick={onCancel}>
            <div className="custom-modal-content" onClick={e => e.stopPropagation()}>
                <div className="modal-icon">⚠️</div>
                <h2>{title || t('admin.deleteConfirmTitle', { defaultValue: 'Silməyə əminsiniz?' })}</h2>
                <p>{message}</p>
                <div className="modal-actions">
                    <button className="confirm-modal-btn-confirm" onClick={onConfirm}>
                        {t('admin.yes', { defaultValue: 'Bəli, sil' })}
                    </button>
                    <button className="confirm-modal-btn-cancel" onClick={onCancel}>
                        {t('admin.no', { defaultValue: 'Xeyr, silmə' })}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmModal;
