import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';
import StatusBadge from '../components/StatusBadge';
import ToastAlert from '../components/ToastAlert';
import InterventionModal from '../components/InterventionModal'; 

export default function TechnicienDashboard() {
    const [missions, setMissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [missionSelectionnee, setMissionSelectionnee] = useState(null);
    const [toastMessage, setToastMessage] = useState('');

    const userName = localStorage.getItem('user_name') || 'Technicien';
    const userRole = localStorage.getItem('user_role') || 'Support Technique';
    const userId = localStorage.getItem('user_id');

    const fetchMissions = async () => {
        try {
            const response = await api.get(`/interventions/mes-missions/${userId}`);
            // Trier pour avoir les tâches en cours en premier
            const sortedMissions = response.data.sort((a, b) => {
                if (a.statutIntervention !== 'TERMINE' && b.statutIntervention === 'TERMINE') return -1;
                if (a.statutIntervention === 'TERMINE' && b.statutIntervention !== 'TERMINE') return 1;
                return new Date(b.datePlanifiee) - new Date(a.datePlanifiee);
            });
            setMissions(sortedMissions);
        } catch (error) {
            console.error("Erreur de récupération:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (userId) fetchMissions();
    }, [userId]);

    const handleModalSuccess = () => {
        setMissionSelectionnee(null);
        fetchMissions();
        setToastMessage("Le rapport a été validé et enregistré.");
        setTimeout(() => setToastMessage(''), 4000);
    };

    const stats = {
        actives: missions.filter(m => m.statutIntervention !== 'TERMINE').length,
        terminees: missions.filter(m => m.statutIntervention === 'TERMINE').length
    };

    return (
        <div style={{ minHeight: '100vh', background: '#fafafa', fontFamily: "'Inter', system-ui, sans-serif" }}>
            <NavBar 
                utilisateur={userName} 
                role={userRole} 
                homeLink="/technicien"
                liens={[
                    { nom: "Mes missions", path: "/technicien" },
                    { nom: "Calendrier", path: "/technicien/calendrier" },
                    { nom: "Inventaire Magasin", path: "/technicien/inventaire" }
                ]}
            />

            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
                <ToastAlert message={toastMessage} type="success" />

                <div style={{ marginBottom: '32px' }}>
                    <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#111827', margin: '0 0 8px 0' }}>Mes missions assignées</h1>
                    <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>Traitez vos interventions et rédigez vos rapports techniques.</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px', marginBottom: '32px' }}>
                    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '20px', display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <div style={{ width: '56px', height: '56px', background: '#eff6ff', color: '#2563eb', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: 700 }}>
                            {stats.actives}
                        </div>
                        <div>
                            <div style={{ fontSize: '16px', fontWeight: 600, color: '#111827' }}>Missions Actives</div>
                            <div style={{ fontSize: '13px', color: '#6b7280' }}>En attente d'exécution ou de rapport</div>
                        </div>
                    </div>
                    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '20px', display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <div style={{ width: '56px', height: '56px', background: '#f0fdf4', color: '#166534', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: 700 }}>
                            {stats.terminees}
                        </div>
                        <div>
                            <div style={{ fontSize: '16px', fontWeight: 600, color: '#111827' }}>Missions Clôturées</div>
                            <div style={{ fontSize: '13px', color: '#6b7280' }}>Historique des interventions résolues</div>
                        </div>
                    </div>
                </div>

                <div style={{ background: '#ffffff', borderRadius: '8px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                                <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Référence</th>
                                <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Sujet de l'intervention</th>
                                <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Planification</th>
                                <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Statut</th>
                                <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', textAlign: 'right' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ padding: '32px', textAlign: 'center', color: '#6b7280', fontSize: '14px' }}>Chargement...</td></tr>
                            ) : missions.length === 0 ? (
                                <tr><td colSpan="5" style={{ padding: '32px', textAlign: 'center', color: '#6b7280', fontSize: '14px' }}>Aucune mission assignée.</td></tr>
                            ) : missions.map((mission) => (
                                <tr key={mission.idIntervention} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                    <td style={{ padding: '16px 24px', fontSize: '13px', fontWeight: 600, color: '#111827' }}>INT-{mission.idIntervention}</td>
                                    <td style={{ padding: '16px 24px', fontSize: '13px', color: '#374151', fontWeight: 500 }}>{mission.titre}</td>
                                    <td style={{ padding: '16px 24px', fontSize: '13px', color: '#6b7280' }}>
                                        {new Date(mission.datePlanifiee).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}
                                    </td>
                                    <td style={{ padding: '16px 24px' }}><StatusBadge status={mission.statutIntervention} /></td>
                                    <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                                        <button 
                                            onClick={() => setMissionSelectionnee(mission)}
                                            style={{ 
                                                background: mission.statutIntervention === 'TERMINE' ? '#f3f4f6' : '#2563eb', 
                                                color: mission.statutIntervention === 'TERMINE' ? '#4b5563' : '#fff',
                                                border: mission.statutIntervention === 'TERMINE' ? '1px solid #e5e7eb' : 'none', 
                                                padding: '6px 16px', borderRadius: '6px', fontSize: '12px', fontWeight: 500, cursor: 'pointer'
                                            }}
                                        >
                                            {mission.statutIntervention === 'TERMINE' ? 'Consulter' : 'Ouvrir'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {missionSelectionnee && (
                <InterventionModal 
                    mission={missionSelectionnee} 
                    onClose={() => setMissionSelectionnee(null)} 
                    onSuccess={handleModalSuccess} 
                />
            )}
        </div>
    );
}