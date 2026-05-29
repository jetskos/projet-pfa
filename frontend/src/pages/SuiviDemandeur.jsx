import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';
import PageHeader from '../components/PageHeader';
import LoadingIndicator from '../components/LoadingIndicator';
import StatusBadge from '../components/StatusBadge';

export default function SuiviDemandeur() {
    const [mesTickets, setMesTickets] = useState([]);
    const [loading, setLoading] = useState(true);

    const userName = localStorage.getItem('user_name') || 'Utilisateur';
    const userRole = localStorage.getItem('user_role') || 'Demandeur';

    useEffect(() => {
        const fetchMonHistorique = async () => {
            try {
                // CORRECTION: Utilisation de l'ID de session dynamique
                const userId = localStorage.getItem('user_id');
                const response = await api.get(`/demandes/utilisateur/${userId}`);
                setMesTickets(response.data);
            } catch (error) {
                console.error("Erreur de récupération de l'historique:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchMonHistorique();
    }, []);

    return (
        <div className="bg-light" style={{ minHeight: '100vh', fontFamily: 'Inter, system-ui, sans-serif' }}>
            <NavBar 
                utilisateur={userName} 
                role={userRole} 
                homeLink="/demandeur"
                liens={[
                    { nom: "Nouveau Ticket", path: "/demandeur" },
                    { nom: "Historique & Suivi", path: "/demandeur/historique" }
                ]}
            />

            <div className="container py-5">
                <PageHeader 
                    title="Suivi des demandes" 
                    subtitle="Consultation de l'état d'avancement des tickets de support." 
                />

                <div className="card border-0 shadow-sm rounded-2 mt-4">
                    <div className="table-responsive">
                        {loading ? (
                            <LoadingIndicator text="Récupération de l'historique..." />
                        ) : mesTickets.length === 0 ? (
                            <div className="p-5 text-center text-muted">
                                <h5 className="text-dark fw-bold">Aucun enregistrement</h5>
                                <p>Aucune demande d'intervention n'a été soumise.</p>
                            </div>
                        ) : (
                            <table className="table table-hover align-middle mb-0">
                                <thead className="bg-light text-muted">
                                    <tr style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        <th className="px-4 py-3 border-0">Référence</th>
                                        <th className="py-3 border-0">Date de création</th>
                                        <th className="py-3 border-0">Équipement</th>
                                        <th className="py-3 border-0">Description technique</th>
                                        <th className="text-end px-4 py-3 border-0">État</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {mesTickets.map((ticket) => (
                                        <tr key={ticket.idDemande}>
                                            <td className="px-4 text-muted fw-medium" style={{ fontSize: '13px' }}>TKT-{ticket.idDemande}</td>
                                            <td className="text-dark" style={{ fontSize: '13px' }}>
                                                {new Date(ticket.dateDemande).toLocaleDateString('fr-FR')}
                                            </td>
                                            <td>
                                                <div className="fw-bold text-dark" style={{ fontSize: '13px' }}>{ticket.nomEquipement}</div>
                                            </td>
                                            <td>
                                                <div className="text-muted text-truncate" style={{ maxWidth: '300px', fontSize: '13px' }}>
                                                    {ticket.description}
                                                </div>
                                            </td>
                                            <td className="text-end px-4 py-3">
                                                <StatusBadge status={ticket.statut} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}