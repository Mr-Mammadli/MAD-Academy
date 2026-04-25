import React, { useEffect } from 'react';
import './Toast.css';

const Toast = ({ toasts, removeToast }) => {
    return (
        <div className="toast-container">
            {toasts.map(toast => (
                <div
                    key={toast.id}
                    className={`toast ${toast.type === 'remove' ? 'toast-remove' : toast.type === 'warn' ? 'toast-warn' : ''}`}
                >
                    {toast.count > 1 && <div className="toast-count">x{toast.count}</div>}
                    <span className="toast-icon">{toast.icon}</span>
                    {toast.message}
                </div>
            ))}
        </div>
    );
};

export default Toast;

// Helper hook
export const useToast = () => {
    const [toasts, setToasts] = React.useState([]);
    const timers = React.useRef({});

    const showToast = (message, type = 'add', icon = '✓') => {
        const id = message + type; // Unique key based on content

        setToasts(prev => {
            const existingIndex = prev.findIndex(t => t.id === id);
            if (existingIndex !== -1) {
                const updatedToasts = [...prev];
                updatedToasts[existingIndex] = {
                    ...updatedToasts[existingIndex],
                    count: (updatedToasts[existingIndex].count || 1) + 1,
                };
                return updatedToasts;
            }
            return [...prev, { id, message, type, icon, count: 1 }];
        });

        // Manage timers for this specific toast
        if (timers.current[id]) clearTimeout(timers.current[id]);
        timers.current[id] = setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
            delete timers.current[id];
        }, 3000);
    };

    const removeToast = (id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
        if (timers.current[id]) {
            clearTimeout(timers.current[id]);
            delete timers.current[id];
        }
    };

    return { toasts, showToast, removeToast };
};
