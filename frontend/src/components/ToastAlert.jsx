import React from 'react';

export default function ToastAlert({ message, type = "dark" }) {
    if (!message) return null;
    return (
        <div className={`alert alert-${type} shadow border-0 text-white rounded-1 d-flex justify-content-center align-items-center py-2 px-4 position-fixed`} style={{ bottom: '30px', left: '50%', transform: 'translateX(-50%)', zIndex: 1100 }}>
            <span className="fw-medium">{message}</span>
        </div>
    );
}