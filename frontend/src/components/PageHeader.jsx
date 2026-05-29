import React from 'react';

export default function PageHeader({ title, subtitle, actionButton }) {
    return (
        <div className="d-flex justify-content-between align-items-end mb-4">
            <div>
                <h2 className="h3 fw-bold text-dark mb-1">{title}</h2>
                {subtitle && <p className="text-muted mb-0">{subtitle}</p>}
            </div>
            {actionButton && <div>{actionButton}</div>}
        </div>
    );
}