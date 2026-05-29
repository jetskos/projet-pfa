import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';
import SearchBar from '../components/SearchBar';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import LoadingIndicator from '../components/LoadingIndicator';
import ToastAlert from '../components/ToastAlert';
import InterventionModal from '../components/InterventionModal'; 

export default function TechnicienDashboard() {
    const [missions, setMissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [rechercheMission, setRechercheMission] = useState('');
    
    const [missionSelectionnee, setMissionSelectionnee] = useState(null);
    const [toastMessage, setToastMessage] = useState('');

    const userName = localStorage.getItem('user_name') || 'Technicien';
    const userRole = localStorage.getItem('user_role') || 'Support Technique';

    const fetchMissions = async () => {
        try {
            const userId = localStorage.getItem('user_id'); 
            const response = await api.get(`/interventions/mes-missions/${userId}`);
            setMissions(response.data);
        } catch (error) {
            console.error("Erreur de récupération:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMissions();
    }, []);

    const missionsFiltrees = missions.filter((m) => {
        const terme = rechercheMission.toLowerCase();
        return (m.titre || '').toLowerCase().includes(terme) || 
               `int-${m.idIntervention}`.toLowerCase().includes(terme);
    });

    const handleModalSuccess = () => {
        setMissionSelectionnee(null);
        fetchMissions();
        setToastMessage("Le rapport a été validé et enregistré dans le système.");
        setTimeout(() => setToastMessage(''), 4000);
    };

    const interventionsEnCours = missions.filter(m => m.statutIntervention !== 'TERMINE').length;
    const interventionsTerminees = missions.filter(m => m.statutIntervention === 'TERMINE').length;

    return (
        <div className="bg-light" style={{ minHeight: '100vh', fontFamily: 'Inter, system-ui, sans-serif' }}>
            <NavBar 
                utilisateur={userName} 
                role={userRole} 
                homeLink="/technicien"
                liens={[
                    { nom: "Mes missions", path: "/technicien", active: true },
                    { nom: "Calendrier", path: "/technicien/calendrier" },
                    { nom: "Inventaire", path: "/technicien/inventaire" }
                ]}
            />

            <div className="container py-5">
                <ToastAlert message={toastMessage} />
                <PageHeader 
                    title="Missions d'intervention" 
                    subtitle="Gestion des ordres de travail assignés." 
                />

                <div className="row mb-4 g-4">
                    <div className="col-md-6">
                        <div className="card border-0 shadow-sm rounded-2 h-100 p-2">
                            <div className="card-body d-flex align-items-center">
                                <div className="bg-primary bg-opacity-10 text-primary rounded-1 d-flex justify-content-center align-items-center me-4" style={{width: '60px', height: '60px'}}>
                                    <h3 className="m-0 fw-bold">{interventionsEnCours}</h3>
                                </div>
                                <div>
                                    <h6 className="fw-bold text-dark mb-1">Missions actives</h6>
                                    <p className="text-muted small mb-0">En attente de résolution</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-6">
                        <div className="card border-0 shadow-sm rounded-2 h-100 p-2">
                            <div className="card-body d-flex align-items-center">
                                <div className="bg-success bg-opacity-10 text-success rounded-1 d-flex justify-content-center align-items-center me-4" style={{width: '60px', height: '60px'}}>
                                    <h3 className="m-0 fw-bold">{interventionsTerminees}</h3>
                                </div>
                                <div>
                                    <h6 className="fw-bold text-dark mb-1">Missions clôturées</h6>
                                    <p className="text-muted small mb-0">Rapports validés</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card border-0 shadow-sm rounded-2 overflow-hidden">
                    <div className="card-header bg-white border-bottom py-3 px-4 d-flex justify-content-between align-items-center">
                        <h6 className="m-0 fw-bold text-dark">Registre des tâches</h6>
                        <SearchBar valeur={rechercheMission} onChange={setRechercheMission} placeholder="Référence ou titre..." />
                    </div>
                    
                    <div className="table-responsive">
                        {loading ? (
                            <LoadingIndicator />
                        ) : missionsFiltrees.length === 0 ? (
                            <div className="p-5 text-center text-muted fw-medium">Aucune mission assignée.</div>
                        ) : (
                            <table className="table table-hover align-middle mb-0">
                                <thead className="bg-light text-muted">
                                    <tr style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        <th className="px-4 py-3 border-0">Référence</th>
                                        <th className="py-3 border-0">Titre de la mission</th>
                                        <th className="py-3 border-0">Date Planifiée</th>
                                        <th className="py-3 border-0">Statut</th>
                                        <th className="text-end px-4 py-3 border-0">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {missionsFiltrees.map((mission) => (
                                        <tr key={mission.idIntervention}>
                                            <td className="px-4 fw-medium text-dark" style={{ fontSize: '13px' }}>INT-{mission.idIntervention}</td>
                                            <td className="fw-medium text-dark" style={{ fontSize: '13px' }}>{mission.titre}</td>
                                            <td className="text-muted" style={{ fontSize: '13px' }}>
                                                {new Date(mission.datePlanifiee).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}
                                            </td>
                                            <td><StatusBadge status={mission.statutIntervention} /></td>
                                            <td className="text-end px-4 py-3">
                                                <button 
                                                    className={`btn btn-sm px-3 fw-medium ${mission.statutIntervention === 'TERMINE' ? 'btn-light border text-dark' : 'btn-dark'}`}
                                                    onClick={() => setMissionSelectionnee(mission)}
                                                >
                                                    {mission.statutIntervention === 'TERMINE' ? 'Consulter' : 'Traiter'}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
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