import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Dashboard = () => {
    const navigate = useNavigate();
    const [missions, setMissions] = useState([]);
    const [loading, setLoading] = useState(true);

    // --- ÉTATS POUR LA FENÊTRE MODALE DU RAPPORT ---
    const [missionSelectionnee, setMissionSelectionnee] = useState(null);
    const [resume, setResume] = useState('');
    const [actionsRealisees, setActionsRealisees] = useState('');
    const [dureeMinutes, setDureeMinutes] = useState(60);
    const [observations, setObservations] = useState('');
    const [resultat, setResultat] = useState('Opérationnel');

    // 1. Récupération des données
    const fetchMissions = async () => {
        try {
            const response = await api.get('/interventions/mes-missions/3');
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

    // 2. Fonctions d'ouverture/fermeture du Pop-up
    const ouvrirModal = (mission) => {
        setMissionSelectionnee(mission);
        // On pré-remplit le résumé avec le titre de la mission
        setResume(`Intervention sur : ${mission.titre}`); 
    };

    const fermerModal = () => {
        setMissionSelectionnee(null);
    };

    // 3. SOUMISSION DU RAPPORT AU BACKEND
    const handleSubmitRapport = async (e) => {
        e.preventDefault();
        try {
            await api.post('/rapports/soumettre', {
                idIntervention: missionSelectionnee.idIntervention,
                resume: resume,
                actionsRealisees: actionsRealisees,
                dureeMinutes: parseInt(dureeMinutes),
                observations: observations,
                resultat: resultat,
                idsPiecesConsommees: [1] // On simule l'utilisation du ventilateur (ID 1) créé dans le Seeder
            });

            alert("Rapport soumis avec succès ! Le stock a été déduit.");
            fermerModal();
            fetchMissions(); // On rafraîchit le tableau pour voir le statut passer à TERMINE
            
        } catch (error) {
            console.error("Erreur lors de la soumission:", error);
            alert("Erreur lors de la soumission du rapport.");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('jwt_token');
        navigate('/login');
    };

    const interventionsEnCours = missions.filter(m => m.statutIntervention === 'EN_COURS' || m.statutIntervention === 'A_FAIRE').length;
    const interventionsTerminees = missions.filter(m => m.statutIntervention === 'TERMINE').length;

    return (
        <div className="d-flex" style={{ minHeight: '100vh', position: 'relative' }}>
            
            {/* BARRE LATÉRALE */}
            <div className="bg-dark text-white p-3 d-flex flex-column" style={{ width: '250px', zIndex: 1 }}>
                <h3 className="mb-4 text-center text-info fw-bold">Portail Technique</h3>
                <ul className="nav nav-pills flex-column mb-auto">
                    <li className="nav-item mb-2"><a href="#" className="nav-link active bg-info text-dark fw-bold">📊 Vue d'ensemble</a></li>
                    <li className="nav-item mb-2"><a href="#" className="nav-link text-white">🎫 Interventions</a></li>
                    <li className="nav-item mb-2"><a href="#" className="nav-link text-white">📦 Stock & Pièces</a></li>
                </ul>
            </div>

            {/* ZONE PRINCIPALE */}
            <div className="flex-grow-1 bg-light" style={{ zIndex: 1 }}>
                <div className="d-flex justify-content-between align-items-center p-3 bg-white shadow-sm border-bottom">
                    <h4 className="m-0 text-secondary">Tableau de Bord Technicien</h4>
                    <div>
                        <span className="me-3 fw-bold">Martin Dubois</span>
                        <button className="btn btn-outline-danger btn-sm fw-bold" onClick={handleLogout}>Déconnexion</button>
                    </div>
                </div>

                <div className="p-4">
                    {/* Statistiques */}
                    <div className="row">
                        <div className="col-md-4 mb-4">
                            <div className="card shadow-sm border-0 border-start border-primary border-5">
                                <div className="card-body">
                                    <h6 className="card-title text-muted text-uppercase fw-bold">Missions à faire</h6>
                                    <h2 className="card-text text-primary fw-bold">{interventionsEnCours}</h2>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4 mb-4">
                            <div className="card shadow-sm border-0 border-start border-success border-5">
                                <div className="card-body">
                                    <h6 className="card-title text-muted text-uppercase fw-bold">Missions terminées</h6>
                                    <h2 className="card-text text-success fw-bold">{interventionsTerminees}</h2>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tableau */}
                    <div className="card shadow-sm border-0 mt-2">
                        <div className="card-header bg-white fw-bold">Mes missions assignées</div>
                        <div className="card-body">
                            {loading ? (
                                <p className="text-center text-muted">Chargement...</p>
                            ) : missions.length === 0 ? (
                                <p className="text-muted text-center my-4">Aucune mission pour le moment.</p>
                            ) : (
                                <table className="table table-hover align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            <th>ID</th>
                                            <th>Titre</th>
                                            <th>Date Planifiée</th>
                                            <th>Statut</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {missions.map((mission) => (
                                            <tr key={mission.idIntervention}>
                                                <td>#{mission.idIntervention}</td>
                                                <td className="fw-bold">{mission.titre}</td>
                                                <td>{new Date(mission.datePlanifiee).toLocaleString('fr-FR')}</td>
                                                <td>
                                                    <span className={`badge ${mission.statutIntervention === 'TERMINE' ? 'bg-success' : 'bg-warning text-dark'}`}>
                                                        {mission.statutIntervention}
                                                    </span>
                                                </td>
                                                <td>
                                                    <button 
                                                        className="btn btn-sm btn-primary"
                                                        onClick={() => ouvrirModal(mission)}
                                                        disabled={mission.statutIntervention === 'TERMINE'} 
                                                    >
                                                        {mission.statutIntervention === 'TERMINE' ? 'Clôturé' : 'Rédiger Rapport'}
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
            </div>

            {/* FENÊTRE MODALE (OVERLAY) */}
            {missionSelectionnee && (
                <div className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
                    <div className="card shadow-lg p-4" style={{ width: '500px', borderRadius: '10px' }}>
                        <h5 className="text-primary fw-bold mb-3">Rapport d'Intervention #{missionSelectionnee.idIntervention}</h5>
                        
                        <form onSubmit={handleSubmitRapport}>
                            <div className="mb-2">
                                <label className="form-label fw-bold small">Résumé</label>
                                <input type="text" className="form-control form-control-sm" value={resume} onChange={e => setResume(e.target.value)} required />
                            </div>
                            <div className="mb-2">
                                <label className="form-label fw-bold small">Actions Réalisées</label>
                                <textarea className="form-control form-control-sm" rows="3" value={actionsRealisees} onChange={e => setActionsRealisees(e.target.value)} required></textarea>
                            </div>
                            <div className="row mb-2">
                                <div className="col-6">
                                    <label className="form-label fw-bold small">Durée (minutes)</label>
                                    <input type="number" className="form-control form-control-sm" value={dureeMinutes} onChange={e => setDureeMinutes(e.target.value)} required />
                                </div>
                                <div className="col-6">
                                    <label className="form-label fw-bold small">Résultat final</label>
                                    <select className="form-select form-select-sm" value={resultat} onChange={e => setResultat(e.target.value)}>
                                        <option value="Opérationnel">Opérationnel</option>
                                        <option value="Partiellement Réparé">Partiellement Réparé</option>
                                        <option value="Non Réparé">Non Réparé</option>
                                    </select>
                                </div>
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-bold small">Observations supplémentaires</label>
                                <input type="text" className="form-control form-control-sm" value={observations} onChange={e => setObservations(e.target.value)} />
                            </div>
                            
                            <div className="alert alert-warning py-1 small">
                                <strong>Info Stock :</strong> La pièce "Ventilateur Serveur 120mm" (ID: 1) sera déduite du stock.
                            </div>

                            <div className="d-flex justify-content-end mt-4">
                                <button type="button" className="btn btn-secondary me-2" onClick={fermerModal}>Annuler</button>
                                <button type="submit" className="btn btn-success fw-bold">Valider & Clôturer</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;