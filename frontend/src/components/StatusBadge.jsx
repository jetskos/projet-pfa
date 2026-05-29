import React from 'react';

export default function StatusBadge({ status }) {
    let config = { bg: 'secondary', text: 'Non Défini' };
    
    switch(status) {
        // Demandes & Interventions
        case 'NOUVEAU': config = { bg: 'danger', text: 'À Assigner' }; break;
        case 'EN_COURS': config = { bg: 'primary', text: 'En Cours' }; break;
        case 'TERMINE': config = { bg: 'success', text: 'Clôturé' }; break;
        // Parc Informatique
        case 'EN_MARCHE': config = { bg: 'success', text: 'Opérationnel' }; break;
        case 'EN_PANNE': config = { bg: 'danger', text: 'Défaillant' }; break;
        case 'EN_MAINTENANCE': config = { bg: 'warning', text: 'Maintenance Requise' }; break;
        // Rapports
        case 'Opérationnel': config = { bg: 'success', text: 'Opérationnel' }; break;
        case 'Non Réparé': config = { bg: 'danger', text: 'Non Réparé' }; break;
        default: config = { bg: 'secondary', text: status || 'Inconnu' };
    }

    return (
        <span className={`badge bg-${config.bg} bg-opacity-10 text-${config.bg} fw-bold px-3 py-2 rounded-pill`}>
            {config.text}
        </span>
    );
}