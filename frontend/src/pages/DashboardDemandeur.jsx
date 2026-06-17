import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';
import ToastAlert from '../components/ToastAlert';

export default function DashboardDemandeur() {
    const [equipements, setEquipements] = useState([]);
    const [idEquipement, setIdEquipement] = useState('');
    const [description, setDescription] = useState('');
    const [recherche, setRecherche] = useState('');
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const [erreur, setErreur] = useState('');

    const userName = localStorage.getItem('user_name') || 'Employé';
    const userRole = localStorage.getItem('user_role') || 'Demandeur';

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
        <div style={{ minHeight: '100vh', background: '#fafafa', fontFamily: "'Inter', system-ui, sans-serif" }}>
            <NavBar 
                utilisateur={userName} role={userRole} homeLink="/demandeur"
                liens={[
                    { nom: "Accueil", path: "/demandeur" },
                    { nom: "Nouveau Ticket", path: "/demandeur/nouveau" },
                    { nom: "Mes Réclamations", path: "/demandeur/suivi" }
                ]}
            />

            <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 20px' }}>
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#111827', margin: '0 0 8px 0' }}>Déclaration d'incident</h1>
                    <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>Renseignez les détails techniques pour solliciter une intervention.</p>
                </div>

                <ToastAlert message={toastMessage} type="success" />

                {erreur && (
                    <div style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', padding: '12px 16px', borderRadius: '8px', fontSize: '13px', fontWeight: 500, marginBottom: '24px' }}>
                        {erreur}
                    </div>
                )}

                <div style={{ background: '#ffffff', borderRadius: '8px', border: '1px solid #e5e7eb', padding: '32px' }}>
                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>
                                1. Identification de l'équipement
                            </label>
                            <input 
                                type="text" 
                                placeholder="Rechercher par désignation ou référence..." 
                                value={recherche}
                                onChange={(e) => setRecherche(e.target.value)}
                                style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '13px', outline: 'none', marginBottom: '12px', background: '#f9fafb' }}
                            />
                            <select 
                                value={idEquipement} 
                                onChange={(e) => setIdEquipement(e.target.value)}
                                required
                                style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '13px', outline: 'none', background: '#fff' }}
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

                        <div style={{ marginBottom: '32px' }}>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>
                                2. Description de l'anomalie
                            </label>
                            <textarea 
                                rows="5" 
                                placeholder="Détaillez le comportement inattendu, les messages d'erreur ou les symptômes matériels..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                                style={{ width: '100%', padding: '12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '13px', outline: 'none', resize: 'none', background: '#f9fafb' }}
                            ></textarea>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #e5e7eb', paddingTop: '24px' }}>
                            <button 
                                type="submit" 
                                disabled={isSubmitting || !idEquipement}
                                style={{ background: '#111827', color: '#fff', border: 'none', padding: '12px 24px', borderRadius: '6px', fontSize: '14px', fontWeight: 500, cursor: (isSubmitting || !idEquipement) ? 'not-allowed' : 'pointer', opacity: (isSubmitting || !idEquipement) ? 0.7 : 1 }}
                            >
                                {isSubmitting ? "Traitement en cours..." : "Soumettre la déclaration"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}