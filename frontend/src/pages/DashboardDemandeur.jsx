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
    const [formProgress, setFormProgress] = useState(0);

    const userName = localStorage.getItem('user_name') || 'Employé';
    const userRole = localStorage.getItem('user_role') || 'Demandeur';

    // ─── CHARGEMENT DES ÉQUIPEMENTS ───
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

    // ─── CALCUL DE LA PROGRESSION ───
    useEffect(() => {
        let progress = 0;
        if (idEquipement) progress += 50;
        if (description.trim().length >= 10) progress += 50; // Demande au moins 10 caractères pour valider l'étape
        setFormProgress(progress);
    }, [idEquipement, description]);

    // ─── FILTRE DE RECHERCHE ───
    const equipementsFiltres = equipements.filter((eq) => {
        const terme = recherche.toLowerCase();
        return (eq.nom || '').toLowerCase().includes(terme) || 
               (eq.localisation || '').toLowerCase().includes(terme) || 
               (eq.reference || '').toLowerCase().includes(terme);
    });

    // ─── SOUMISSION ───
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
            setFormProgress(0);
            setTimeout(() => setToastMessage(''), 5000);
        } catch (error) {
            console.error("Erreur:", error);
            setErreur("Une erreur est survenue lors de l'enregistrement du ticket.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: '#FAFAFA', fontFamily: "'Inter', system-ui, sans-serif", color: '#111827' }}>
            <NavBar 
                utilisateur={userName} role={userRole} homeLink="/demandeur"
                liens={[
                    { nom: "Accueil", path: "/demandeur" },
                    { nom: "Nouveau Ticket", path: "/demandeur/nouveau" },
                    { nom: "Mes Réclamations", path: "/demandeur/suivi" }
                ]}
            />

            <div style={{ maxWidth: '800px', margin: '0 auto', padding: '48px 20px' }}>
                
                {/* En-tête */}
                <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '64px', height: '64px', background: '#EFF6FF', borderRadius: '16px', marginBottom: '16px' }}>
                        {/* Icône SVG (sans dépendance lucide-react) */}
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline>
                            <line x1="16" y1="13" x2="8" y2="13"></line>
                            <line x1="16" y1="17" x2="8" y2="17"></line>
                            <polyline points="10 9 9 9 8 9"></polyline>
                        </svg>
                    </div>
                    <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#111827', margin: '0 0 8px 0', letterSpacing: '-0.02em' }}>Déclaration d'incident</h1>
                    <p style={{ fontSize: '15px', color: '#6B7280', margin: 0 }}>Renseignez les détails techniques pour solliciter une intervention.</p>
                </div>

                <ToastAlert message={toastMessage} type="success" />

                {erreur && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA', padding: '16px', borderRadius: '12px', fontSize: '14px', fontWeight: 500, marginBottom: '24px' }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                        {erreur}
                    </div>
                )}

                {/* Conteneur principal du formulaire */}
                <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #E5E7EB', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)', overflow: 'hidden' }}>
                    
                    {/* Barre de progression en haut de la carte */}
                    <div style={{ background: '#F3F4F6', padding: '16px 32px', borderBottom: '1px solid #E5E7EB', display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                <span style={{ fontSize: '12px', fontWeight: 600, color: '#4B5563', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Progression</span>
                                <span style={{ fontSize: '12px', fontWeight: 600, color: formProgress === 100 ? '#059669' : '#2563EB' }}>{formProgress}%</span>
                            </div>
                            <div style={{ height: '6px', background: '#E5E7EB', borderRadius: '4px', overflow: 'hidden' }}>
                                <div style={{ 
                                    width: `${formProgress}%`, 
                                    height: '100%', 
                                    background: formProgress === 100 ? '#10B981' : '#3B82F6', 
                                    transition: 'width 0.4s ease, background-color 0.4s ease' 
                                }} />
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} style={{ padding: '32px' }}>
                        
                        {/* ÉTAPE 1 : Équipement */}
                        <div style={{ marginBottom: '32px' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 700, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '16px' }}>
                                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#DBEAFE', color: '#1D4ED8', width: '24px', height: '24px', borderRadius: '50%' }}>1</span>
                                Identification de l'équipement
                            </label>
                            
                            <div style={{ position: 'relative', marginBottom: '12px' }}>
                                <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                                </div>
                                <input 
                                    type="text" 
                                    placeholder="Rechercher par désignation ou référence..." 
                                    value={recherche}
                                    onChange={(e) => setRecherche(e.target.value)}
                                    style={{ width: '100%', padding: '12px 12px 12px 40px', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '14px', outline: 'none', background: '#F9FAFB', transition: 'border-color 0.2s, box-shadow 0.2s' }}
                                    onFocus={e => { e.target.style.borderColor = '#3B82F6'; e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)'; e.target.style.background = '#FFFFFF'; }}
                                    onBlur={e => { e.target.style.borderColor = '#D1D5DB'; e.target.style.boxShadow = 'none'; e.target.style.background = '#F9FAFB'; }}
                                />
                            </div>
                            
                            <select 
                                value={idEquipement} 
                                onChange={(e) => setIdEquipement(e.target.value)}
                                required
                                style={{ width: '100%', padding: '12px', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '14px', outline: 'none', background: '#FFFFFF', transition: 'border-color 0.2s, box-shadow 0.2s' }}
                                size={recherche ? 4 : 1}
                                onFocus={e => { e.target.style.borderColor = '#3B82F6'; e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)'; }}
                                onBlur={e => { e.target.style.borderColor = '#D1D5DB'; e.target.style.boxShadow = 'none'; }}
                            >
                                <option value="">-- Sélectionner l'équipement cible --</option>
                                {equipementsFiltres.map(eq => (
                                    <option key={eq.idEquipement} value={eq.idEquipement} style={{ padding: '8px' }}>
                                        {eq.nom} - Réf: {eq.reference} ({eq.localisation})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* ÉTAPE 2 : Description */}
                        <div style={{ marginBottom: '32px' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 700, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '16px' }}>
                                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#DBEAFE', color: '#1D4ED8', width: '24px', height: '24px', borderRadius: '50%' }}>2</span>
                                Description de l'anomalie
                            </label>
                            
                            <textarea 
                                rows="5" 
                                placeholder="Détaillez le comportement inattendu, les messages d'erreur ou les symptômes observés (min. 10 caractères)..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                                style={{ width: '100%', padding: '16px', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '14px', outline: 'none', resize: 'none', background: '#F9FAFB', lineHeight: '1.5', transition: 'border-color 0.2s, box-shadow 0.2s' }}
                                onFocus={e => { e.target.style.borderColor = '#3B82F6'; e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)'; e.target.style.background = '#FFFFFF'; }}
                                onBlur={e => { e.target.style.borderColor = '#D1D5DB'; e.target.style.boxShadow = 'none'; e.target.style.background = '#F9FAFB'; }}
                            ></textarea>
                            <div style={{ textAlign: 'right', marginTop: '8px', fontSize: '12px', color: description.length < 10 ? '#9CA3AF' : '#10B981' }}>
                                {description.length} caractères
                            </div>
                        </div>

                        {/* SOUMISSION */}
                        <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #E5E7EB', paddingTop: '24px' }}>
                            <button 
                                type="submit" 
                                disabled={isSubmitting || !idEquipement || description.trim().length < 10}
                                style={{ 
                                    display: 'flex', alignItems: 'center', gap: '8px',
                                    background: (isSubmitting || !idEquipement || description.trim().length < 10) ? '#D1D5DB' : '#111827', 
                                    color: '#FFFFFF', 
                                    border: 'none', 
                                    padding: '14px 28px', 
                                    borderRadius: '8px', 
                                    fontSize: '15px', 
                                    fontWeight: 600, 
                                    cursor: (isSubmitting || !idEquipement || description.trim().length < 10) ? 'not-allowed' : 'pointer', 
                                    transition: 'background-color 0.2s, transform 0.1s' 
                                }}
                                onMouseEnter={e => {
                                    if (!(isSubmitting || !idEquipement || description.trim().length < 10)) e.currentTarget.style.transform = 'translateY(-1px)';
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                }}
                            >
                                {isSubmitting ? (
                                    "Traitement en cours..."
                                ) : (
                                    <>
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                                        Soumettre la déclaration
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}