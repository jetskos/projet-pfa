import React from 'react';

export default function StatusBadge({ status }) {
    let s = { bg: '#f3f4f6', color: '#4b5563', text: status || 'INCONNU', dot: '#9ca3af' };
    
    const statusUpper = (status || '').toUpperCase();

    if (['NOUVEAU', 'EN_PANNE', 'NON RÉPARÉ'].includes(statusUpper)) {
        s = { bg: '#fef2f2', color: '#dc2626', text: statusUpper === 'NOUVEAU' ? 'À ASSIGNER' : statusUpper, dot: '#ef4444' };
    } else if (['EN_COURS', 'EN_MAINTENANCE', 'PLANIFIE'].includes(statusUpper)) {
        s = { bg: '#fffbeb', color: '#b45309', text: statusUpper === 'EN_COURS' ? 'EN COURS' : statusUpper, dot: '#f59e0b' };
    } else if (['TERMINE', 'EN_MARCHE', 'OPÉRATIONNEL'].includes(statusUpper)) {
        s = { bg: '#f0fdf4', color: '#166534', text: statusUpper === 'TERMINE' ? 'RÉSOLU' : statusUpper, dot: '#22c55e' };
    }

    return (
        <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            padding: '4px 10px', borderRadius: '6px',
            fontSize: '11px', fontWeight: 600, letterSpacing: '0.03em',
            background: s.bg, color: s.color, border: `1px solid ${s.color}30`
        }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: s.dot }}></span>
            {s.text}
        </span>
    );
}