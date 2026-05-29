import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';
import PageHeader from '../components/PageHeader';
import ToastAlert from '../components/ToastAlert';

export default function DashboardDemandeur() {
    const [equipements, setEquipements] = useState([]);
    const [idEquipement, setIdEquipement] = useState('');
    const [description, setDescription] = useState('');
    const [recherche, setRecherche] = useState('');
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const [erreur, setErreur] = useState('');

    const userName = localStorage.getItem('user_name') || 'Utilisateur';
    const userRole = localStorage.getItem('user_role') || 'Département Informatique';

    useEffect(() => {
        const fetchEquipements = async () => {
            try {
                const response = await api.get('/equipements/tous');
                setEquipements(response.data);
            } catch (error) {
                console.error("Erreur chargement équipements:", error);
            }
        };
        fetchEquipements();
    }, []);

    const equipementsFiltres = equipements.filter((eq) => {
        const terme = recherche.toLowerCase();
        return (eq.nom || '').toLowerCase().includes(terme) || 
               (eq.localisation || '').toLowerCase().includes(terme) || 
               (eq.reference || '').toLowerCase().includes(terme);
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setToastMessage('');
        setErreur('');

        const userIdConnecte = localStorage.getItem('user_id');

        try {
            await api.post('/demandes', {
                idDemandeur: parseInt(userIdConnecte), 
                idEquipement: parseInt(idEquipement),
                description: description
            });
            
            setToastMessage("Le ticket a été enregistré et transmis au support technique.");
            setDescription('');
            setIdEquipement('');
            setRecherche(''); 
            
            setTimeout(() => setToastMessage(''), 5000);
        } catch (error) {
            console.error("Erreur:", error);
            setErreur("Une erreur est survenue lors de l'enregistrement du ticket.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-light" style={{ minHeight: '100vh', fontFamily: 'Inter, system-ui, sans-serif' }}>
            <NavBar 
                utilisateur={userName} 
                role={userRole} 
                homeLink="/demandeur"
                liens={[
                    { nom: "Nouveau Ticket", path: "/demandeur", active: true },
                    { nom: "Historique & Suivi", path: "/demandeur/historique" }
                ]}
            />

            <div className="container py-5">
                <div className="row justify-content-center">
                    <div className="col-lg-8">
                        
                        <div className="mb-4 text-center">
                            <h2 className="fw-bolder text-dark">Déclaration d'incident</h2>
                            <p className="text-muted">Renseignez les détails techniques pour solliciter une intervention.</p>
                        </div>

                        <ToastAlert message={toastMessage} type="success" />

                        {erreur && (
                            <div className="alert alert-danger border-0 rounded-2 p-3 mb-4 fw-medium">{erreur}</div>
                        )}

                        <div className="card border-0 shadow-sm rounded-2">
                            <div className="card-body p-5">
                                <form onSubmit={handleSubmit}>
                                    <div className="mb-4">
                                        <label className="form-label text-muted fw-bold" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                            1. Identification de l'équipement
                                        </label>
                                        
                                        <div className="mb-2">
                                            <input 
                                                type="text" 
                                                className="form-control bg-light border-1 py-2" 
                                                placeholder="Rechercher par désignation ou référence..." 
                                                value={recherche}
                                                onChange={(e) => setRecherche(e.target.value)}
                                                style={{ fontSize: '13px' }}
                                            />
                                        </div>

                                        <select 
                                            className="form-select bg-light border-1" 
                                            value={idEquipement} 
                                            onChange={(e) => setIdEquipement(e.target.value)}
                                            required
                                            style={{ fontSize: '13px' }}
                                            size={recherche ? 4 : 1}
                                        >
                                            <option value="">-- Sélectionner l'équipement cible --</option>
                                            {equipementsFiltres.map(eq => (
                                                <option key={eq.idEquipement} value={eq.idEquipement}>
                                                    {eq.nom} - Réf: {eq.reference} ({eq.localisation})
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="mb-5 mt-4">
                                        <label className="form-label text-muted fw-bold" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                            2. Description de l'anomalie
                                        </label>
                                        <textarea 
                                            className="form-control bg-light border-1 p-3" 
                                            rows="5" 
                                            placeholder="Détaillez le comportement inattendu, les messages d'erreur ou les symptômes matériels..."
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            required
                                            style={{ fontSize: '13px', resize: 'none' }}
                                        ></textarea>
                                    </div>

                                    <div className="text-end border-top pt-4">
                                        <button 
                                            type="submit" 
                                            className="btn btn-dark fw-medium px-5 rounded-1 shadow-sm"
                                            disabled={isSubmitting || !idEquipement}
                                        >
                                            {isSubmitting ? "Traitement..." : "Soumettre la déclaration"}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}