import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';
import StatusBadge from '../components/StatusBadge';

export default function SuiviDemandeur() {
    const [mesTickets, setMesTickets] = useState([]);
    const [loading, setLoading] = useState(true);

    const userName = localStorage.getItem('user_name') || 'Employé';
    const userRole = localStorage.getItem('user_role') || 'Demandeur';

    useEffect(() => {
        const fetchMonHistorique = async () => {
            try {
                const userId = localStorage.getItem('user_id');
                const response = await api.get(`/demandes/utilisateur/${userId}`);
                setMesTickets(response.data);
            } catch (error) {
                console.error("Erreur historique:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchMonHistorique();
    }, []);

    return (
        <div style={{ minHeight: '100vh', background: '#fafafa', fontFamily: "'Inter', system-ui, sans-serif" }}>
            <NavBar 
                utilisateur={userName} role={userRole} homeLink="/demandeur"
                liens={[
                    { nom: "Accueil", path: "/demandeur" },
                    { nom: "Nouveau Ticket", path: "/demandeur/nouveau" },
                    { nom: "Mes Réclamations", path: "/demandeur/suivi" }
                ]}
            />

            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
                <div style={{ marginBottom: '32px' }}>
                    <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#111827', margin: '0 0 8px 0' }}>Suivi des demandes</h1>
                    <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>Consultation de l'état d'avancement de vos tickets de support.</p>
                </div>

                <div style={{ background: '#ffffff', borderRadius: '8px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                                <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Référence</th>
                                <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Date de création</th>
                                <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Équipement</th>
                                <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Description</th>
                                <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'right' }}>État</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ padding: '32px', textAlign: 'center', color: '#6b7280', fontSize: '14px' }}>Chargement de l'historique...</td></tr>
                            ) : mesTickets.length === 0 ? (
                                <tr><td colSpan="5" style={{ padding: '32px', textAlign: 'center', color: '#6b7280', fontSize: '14px' }}>Vous n'avez soumis aucune demande.</td></tr>
                            ) : mesTickets.map((ticket) => (
                                <tr key={ticket.idDemande} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                    <td style={{ padding: '16px 24px', fontSize: '13px', fontWeight: 600, color: '#111827' }}>TKT-{ticket.idDemande}</td>
                                    <td style={{ padding: '16px 24px', fontSize: '13px', color: '#4b5563' }}>{new Date(ticket.dateDemande).toLocaleDateString('fr-FR')}</td>
                                    <td style={{ padding: '16px 24px', fontSize: '13px', fontWeight: 600, color: '#111827' }}>{ticket.nomEquipement}</td>
                                    <td style={{ padding: '16px 24px', fontSize: '13px', color: '#6b7280', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ticket.description}</td>
                                    <td style={{ padding: '16px 24px', textAlign: 'right' }}><StatusBadge status={ticket.statut} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}