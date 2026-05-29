import React from 'react';

export default function LoadingIndicator({ text = "Chargement des données..." }) {
    return (
        <div className="p-5 text-center text-muted">
            <div className="spinner-border spinner-border-sm text-primary me-2" role="status"></div> 
            {text}
        </div>
    );
}